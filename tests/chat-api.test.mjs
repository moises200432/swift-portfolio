import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import handler from "../api/chat.ts";

const originalFetch = globalThis.fetch;
const originalKey = process.env.GEMINI_API_KEY;

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = originalKey;
});

async function request(body, method = "POST") {
  const response = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.data = JSON.parse(value); },
  };
  await handler({ method, body }, response);
  return response;
}

const context = "Documentos destacados\nBachiller Técnico – Diseño y Desarrollo de Software\nTECSUP N° 1 · Septiembre 2026";

test("sends the entire page context and the visitor's message to Gemini", async () => {
  process.env.GEMINI_API_KEY = "test-key";
  globalThis.fetch = async (url, options) => {
    assert.match(url, /:generateContent$/);
    assert.equal(options.headers["x-goog-api-key"], "test-key");
    const body = JSON.parse(options.body);
    assert.ok(body.systemInstruction.parts[0].text.includes(context));
    assert.deepEqual(body.contents, [{ role: "user", parts: [{ text: "¿Qué hay en documentos destacados?" }] }]);
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: "El Bachiller Técnico de TECSUP." }] } }],
    }), { status: 200 });
  };
  const res = await request({ pageContext: context, history: [{ role: "user", text: "¿Qué hay en documentos destacados?" }] });
  assert.equal(res.statusCode, 200);
  assert.equal(res.data.reply, "El Bachiller Técnico de TECSUP.");
});

test("reports missing configuration without contacting the provider", async () => {
  delete process.env.GEMINI_API_KEY;
  globalThis.fetch = () => { throw new Error("unexpected request"); };
  const res = await request({ pageContext: context, history: [{ role: "user", text: "hola" }] });
  assert.equal(res.statusCode, 503);
  assert.match(res.data.error, /no está configurado/);
});

test("rejects malformed or oversized requests", async () => {
  const res = await request({ pageContext: context, history: [{ role: "user", text: "a".repeat(4001) }] });
  assert.equal(res.statusCode, 400);
});

test("reports provider errors without leaking credentials", async () => {
  process.env.GEMINI_API_KEY = "test-key";
  globalThis.fetch = async () => new Response("provider error", { status: 429 });
  const res = await request({ pageContext: context, history: [{ role: "user", text: "hola" }] });
  assert.equal(res.statusCode, 502);
  assert.doesNotMatch(JSON.stringify(res.data), /test-key/);
});
