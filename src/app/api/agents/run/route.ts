import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getGeminiClient } from '@/lib/gemini';
import {
  AGENT_BY_ID,
  VALID_AGENT_IDS,
  getAgentSystemInstruction,
  type AgentId,
} from '@/lib/aiAgentsCatalog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// In-memory sliding window rate limit (20 runs per minute per IP)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const ipBuckets = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = ipBuckets.get(ip) ?? [];
  const recent = prev.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipBuckets.set(ip, recent);
    return false;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);
  if (ipBuckets.size > 2000) {
    for (const [key, timestamps] of ipBuckets.entries()) {
      if (timestamps.every((ts) => now - ts >= RATE_WINDOW_MS)) {
        ipBuckets.delete(key);
      }
    }
  }
  return true;
}

const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'] as const;

const requestSchema = z.object({
  agentId: z.enum(VALID_AGENT_IDS as [AgentId, ...AgentId[]]),
  prompt: z.string().trim().min(3, 'Please describe your question or bill details.').max(4000),
  language: z.enum(['EN', 'HI', 'TE', 'TA', 'KN', 'MR']).default('EN'),
  city: z.string().trim().max(80).optional(),
  imageBase64: z.string().max(6_000_000).optional(),
  imageMimeType: z.enum(ALLOWED_IMAGE_MIME).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        text: z.string().max(2500),
      })
    )
    .max(6)
    .optional(),
});

function sanitizeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

interface GroundedSource {
  url: string;
  title: string;
}

function extractSourcesFromSteps(steps: unknown): GroundedSource[] {
  if (!Array.isArray(steps)) return [];
  const seen = new Map<string, GroundedSource>();

  for (const step of steps) {
    if (!step || typeof step !== 'object') continue;
    const s = step as Record<string, unknown>;
    if (s.type === 'model_output' && Array.isArray(s.content)) {
      for (const block of s.content) {
        if (!block || typeof block !== 'object') continue;
        const b = block as Record<string, unknown>;
        if (b.type === 'text' && Array.isArray(b.annotations)) {
          for (const ann of b.annotations) {
            if (!ann || typeof ann !== 'object') continue;
            const a = ann as Record<string, unknown>;
            if (a.type === 'url_citation') {
              const safeUrl = sanitizeHttpUrl(a.url);
              if (safeUrl && !seen.has(safeUrl)) {
                const title =
                  typeof a.title === 'string' && a.title.trim()
                    ? a.title.trim().slice(0, 120)
                    : new URL(safeUrl).hostname.replace(/^www\./, '');
                seen.set(safeUrl, { url: safeUrl, title });
              }
            }
          }
        }
      }
    }
  }

  return Array.from(seen.values()).slice(0, 8);
}

export async function POST(req: Request) {
  const forwardedFor = req.headers.get('x-forwarded-for') || '';
  const clientIp = forwardedFor.split(',')[0]?.trim() || 'unknown';

  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      { error: 'Too many requests in a short time. Please wait a minute and try again.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Invalid input parameters.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const { agentId, prompt, language, city, imageBase64, imageMimeType, history } = parsed.data;
  const agent = AGENT_BY_ID[agentId];

  const ai = getGeminiClient();
  if (!ai) {
    return NextResponse.json(
      {
        error:
          'Live AI engine is not configured on this deployment yet. Please ensure GEMINI_API_KEY is set in server environment secrets.',
      },
      { status: 503 }
    );
  }

  // Validate base64 image payload if attached
  let cleanImageData: string | undefined;
  let cleanImageMime: (typeof ALLOWED_IMAGE_MIME)[number] | undefined;
  if (imageBase64) {
    const stripped = imageBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim();
    if (!/^[A-Za-z0-9+/=\r\n]+$/.test(stripped)) {
      return NextResponse.json({ error: 'Invalid image attachment format.' }, { status: 400 });
    }
    if (stripped.length > 5_600_000) {
      return NextResponse.json(
        { error: 'Image is too large. Please attach an image under 4 MB.' },
        { status: 400 }
      );
    }
    cleanImageData = stripped;
    cleanImageMime = imageMimeType || 'image/jpeg';
  }

  const systemInstruction = getAgentSystemInstruction(agentId, language, city);

  // Build stateless multi-turn context cleanly when follow-up turns exist
  const historyTranscript =
    history && history.length > 0
      ? `Previous conversation context:\n${history
          .map((turn) => `${turn.role === 'user' ? 'User' : 'Agent'}: ${turn.text}`)
          .join('\n\n')}\n\nLatest user message:\n${prompt}`
      : prompt;

  const inputPayload =
    cleanImageData && cleanImageMime
      ? [
          {
            type: 'image' as const,
            mime_type: cleanImageMime,
            data: cleanImageData,
          },
          {
            type: 'text' as const,
            text: historyTranscript,
          },
        ]
      : historyTranscript;

  const tools = agent.usesLiveWebSearch
    ? [{ type: 'google_search' as const }]
    : undefined;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      try {
        sendEvent('meta', {
          agentId: agent.id,
          agentName: agent.name,
          model: 'gemini-4-hydrogen',
          liveWebSearch: agent.usesLiveWebSearch,
          hasImage: Boolean(cleanImageData),
        });

        const interactionStream = await ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: inputPayload,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: agent.thinkingLevel,
          },
          ...(tools ? { tools } : {}),
          stream: true,
          store: false,
        });

        let streamedChars = 0;
        let sources: GroundedSource[] = [];

        for await (const event of interactionStream) {
          if (event.event_type === 'step.delta') {
            const delta = event.delta as { type?: string; text?: string };
            if (delta?.type === 'text' && typeof delta.text === 'string' && delta.text.length > 0) {
              streamedChars += delta.text.length;
              sendEvent('delta', { text: delta.text });
            }
          } else if (event.event_type === 'interaction.completed') {
            const completed = event.interaction as {
              output_text?: string;
              steps?: unknown;
            };
            sources = extractSourcesFromSteps(completed?.steps);
            if (streamedChars === 0 && typeof completed?.output_text === 'string' && completed.output_text) {
              sendEvent('delta', { text: completed.output_text });
            }
          }
        }

        if (sources.length > 0) {
          sendEvent('sources', { sources });
        }

        sendEvent('done', { ok: true });
      } catch (err) {
        const rawMsg = err instanceof Error ? err.message : String(err);
        let userMessage = 'The AI agent encountered a temporary error. Please retry in a few seconds.';
        if (/API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(rawMsg)) {
          userMessage = 'AI service credentials could not be verified on the server. Please check GEMINI_API_KEY.';
        } else if (/RESOURCE_EXHAUSTED|429/i.test(rawMsg)) {
          userMessage = 'High demand right now — please wait 15 seconds and run the agent again.';
        } else if (/timeout|aborted/i.test(rawMsg)) {
          userMessage = 'The request took too long to complete. Try shortening your input or retrying.';
        }
        sendEvent('error', { error: userMessage });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
