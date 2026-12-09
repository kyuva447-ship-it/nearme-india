// Central 1-Month Free Launch Offer configuration for NearMe India.
// Automatically reverts to regular Razorpay pricing (₹49 / ₹199 / ₹299) after the 30-day window ends.

export const LAUNCH_FREE_UNTIL_ISO = '2027-01-09T23:59:59+05:30';
export const LAUNCH_FREE_END_LABEL = '9 Jan 2027';
export const LAUNCH_FREE_LEADS_CREDIT = 25;

export function isLaunchFreeMonthActive(now: Date = new Date()): boolean {
  return now.getTime() <= Date.parse(LAUNCH_FREE_UNTIL_ISO);
}

export function getLaunchFreeDaysRemaining(now: Date = new Date()): number {
  const diffMs = Date.parse(LAUNCH_FREE_UNTIL_ISO) - now.getTime();
  if (diffMs <= 0) return 0;
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}
