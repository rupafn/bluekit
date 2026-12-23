import { createHash } from "node:crypto";

/** Saves an address from the early bird form in Cloud Firestore, in the "earlyBirds" collection.
 *  Firebase App Hosting gives the server its own account, so there's no key to keep. Read the list in the Firebase console. */
const GOOGLE = "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token";
const answer = (status: number, body: object) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

function project(): string | undefined {
  try { return JSON.parse(process.env.FIREBASE_CONFIG ?? "{}").projectId ?? process.env.GOOGLE_CLOUD_PROJECT; } catch { return process.env.GOOGLE_CLOUD_PROJECT; }
}

/** Enough to stop someone holding down a button. Each copy of the server counts for itself. */
const WINDOW = 60_000, MOST = 5;
const seen = new Map<string, number[]>();
function tooMany(from: string) {
  const now = Date.now(), times = (seen.get(from) ?? []).filter((t) => now - t < WINDOW);
  if (seen.size > 5000) seen.clear();
  if (times.length >= MOST) return true;
  seen.set(from, [...times, now]);
  return false;
}

export async function POST(request: Request) {
  // Other websites can't use this form.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return answer(403, { error: "refused" });
  const text = await request.text().catch(() => "");
  let body: { email?: unknown; company?: unknown } = {};
  try { if (text.length < 1000) body = JSON.parse(text) ?? {}; } catch { /* Handled below, as an address that isn't there. */ }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(email)) return answer(400, { error: "email" });
  // People can't see this field, so only a program fills it in. It hears yes, and nothing is saved.
  if (body.company) return answer(200, { ok: true });
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) return answer(429, { error: "wait" });

  try {
    const id = project();
    if (!id) throw new Error("There's no Firebase project here, so sign-ups only work on the live site.");
    const signal = AbortSignal.timeout(8000);
    const token = await fetch(GOOGLE, { headers: { "metadata-flavor": "Google" }, cache: "no-store", signal });
    if (!token.ok) throw new Error(`Google's sign-in answered ${token.status}.`);
    // The name is made from the address, so signing up twice leaves one entry.
    const name = createHash("sha256").update(email).digest("hex");
    const saved = await fetch(`https://firestore.googleapis.com/v1/projects/${id}/databases/(default)/documents/earlyBirds?documentId=${name}`, {
      method: "POST", cache: "no-store", signal,
      headers: { authorization: `Bearer ${(await token.json()).access_token}`, "content-type": "application/json" },
      body: JSON.stringify({ fields: { email: { stringValue: email }, createdAt: { timestampValue: new Date().toISOString() } } }),
    });
    if (!saved.ok && saved.status !== 409) throw new Error(`Cloud Firestore answered ${saved.status}.${saved.status === 404 ? " Create the database in the Firebase console." : ""}`);
    return answer(200, { ok: true });
  } catch (error) {
    // The address stays out of the log.
    console.error("An early bird sign-up wasn't saved.", (error as Error).message);
    return answer(503, { error: "unavailable" });
  }
}
