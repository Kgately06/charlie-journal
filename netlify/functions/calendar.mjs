import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export default async function calendar(request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    "X-Frame-Options": "DENY"
  };
  const reply = (body, status = 200) => Response.json(body, { status, headers });
  if (!["GET", "PUT"].includes(request.method)) return reply({}, 405);
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return reply({}, 403);
  const token = request.headers.get("Authorization")?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if (!token) return reply({}, 401);
  const key = createHash("sha256").update(token).digest("hex");
  let items, revision;
  if (request.method === "PUT") {
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("Content-Type") || "")) return reply({}, 415);
    const maxBytes = 1000000;
    if (Number(request.headers.get("Content-Length")) > maxBytes) return reply({}, 413);
    const reader = request.body?.getReader();
    if (!reader) return reply({}, 400);
    const chunks = [];
    let length = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        length += value.byteLength;
        if (length > maxBytes) { await reader.cancel(); return reply({}, 413); }
        chunks.push(value);
      }
    } catch { return reply({}, 400); }
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    let body;
    try { body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)); }
    catch { return reply({}, 400); }
    if (!Array.isArray(body?.items) || body.items.length > 5000) return reply({}, 400);
    if (body.revision !== undefined && (typeof body.revision !== "string" || !body.revision || body.revision.length > 256)) return reply({}, 400);
    revision = body.revision;
    items = [];
    const ids = new Set();
    for (const item of body.items) {
      if (!item || typeof item.id !== "string" || !item.id || item.id.length > 64 || ids.has(item.id)
        || !validDate(item.date) || !["Event", "Reminder"].includes(item.kind)
        || typeof item.title !== "string" || !item.title.trim() || item.title.length > 180
        || typeof item.time !== "string" || !(item.time === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time))) return reply({}, 400);
      ids.add(item.id);
      items.push({ id: item.id, date: item.date, kind: item.kind, title: item.title.trim(), time: item.time, important: item.important === true });
    }
  }
  try {
    const store = getStore({ name: "family-calendars", consistency: "strong" });
    if (request.method === "GET") {
      const result = await store.getWithMetadata(key, { type: "json" });
      return result ? reply({ items: result.data, revision: result.etag }) : reply({}, 404);
    }
    const options = revision ? { onlyIfMatch: revision } : { onlyIfNew: true };
    const saved = await store.setJSON(key, items, options);
    return saved.modified ? reply({ revision: saved.etag }) : reply({}, 409);
  } catch {
    return reply({ error: "Calendar storage is temporarily unavailable. Please try again." }, 503);
  }
}
