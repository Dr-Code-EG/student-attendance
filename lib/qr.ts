import crypto from "crypto";

export const ROTATION_SECONDS = 30;
const TOLERANCE_WINDOWS = 1; // accept previous and next windows for clock skew

export function currentWindow(rotationSeconds = ROTATION_SECONDS) {
  return Math.floor(Date.now() / 1000 / rotationSeconds);
}

export function buildToken(
  secret: string,
  lectureId: string,
  windowIndex: number
) {
  const h = crypto.createHmac("sha256", secret);
  h.update(`${lectureId}.${windowIndex}`);
  return h.digest("hex").slice(0, 16);
}

export function verifyToken(
  secret: string,
  lectureId: string,
  token: string,
  rotationSeconds = ROTATION_SECONDS
): { ok: true; window: number } | { ok: false } {
  const now = currentWindow(rotationSeconds);
  for (let d = -TOLERANCE_WINDOWS; d <= TOLERANCE_WINDOWS; d++) {
    const expected = buildToken(secret, lectureId, now + d);
    if (
      token.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected))
    ) {
      return { ok: true, window: now + d };
    }
  }
  return { ok: false };
}

export function generateSecret(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function buildScanUrl(
  baseUrl: string,
  lectureId: string,
  token: string
) {
  const u = new URL("/scan", baseUrl);
  u.searchParams.set("l", lectureId);
  u.searchParams.set("t", token);
  return u.toString();
}
