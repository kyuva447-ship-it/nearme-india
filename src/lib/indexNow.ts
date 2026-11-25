export const INDEXNOW_KEY = 'nearme-india-indexnow-2026';
export const INDEXNOW_HOST = 'www.nearme-india.org';
export const INDEXNOW_KEY_LOCATION = `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`;

export interface IndexNowResult {
  ok: boolean;
  status: number;
  submittedCount: number;
  endpoint: string;
  error?: string;
}

export async function submitUrlsToIndexNow(rawUrls: string[]): Promise<IndexNowResult> {
  const uniqueUrls = Array.from(
    new Set(
      rawUrls
        .map((u) => (u.startsWith('http') ? u : `https://${INDEXNOW_HOST}${u.startsWith('/') ? u : `/${u}`}`))
        .filter((u) => u.startsWith(`https://${INDEXNOW_HOST}/`) || u === `https://${INDEXNOW_HOST}`)
    )
  ).slice(0, 100);

  if (uniqueUrls.length === 0) {
    return {
      ok: false,
      status: 400,
      submittedCount: 0,
      endpoint: 'https://api.indexnow.org/indexnow',
      error: 'No valid nearme-india.org URLs to submit',
    };
  }

  const endpoint = 'https://api.indexnow.org/indexnow';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify({
        host: INDEXNOW_HOST,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        urlList: uniqueUrls,
      }),
      signal: AbortSignal.timeout(8000),
    });

    // IndexNow returns 200 OK or 202 Accepted on success
    const ok = res.status === 200 || res.status === 202;
    return {
      ok,
      status: res.status,
      submittedCount: uniqueUrls.length,
      endpoint,
      ...(!ok ? { error: `IndexNow HTTP ${res.status}` } : {}),
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      submittedCount: uniqueUrls.length,
      endpoint,
      error: err instanceof Error ? err.message.slice(0, 120) : 'IndexNow network error',
    };
  }
}
