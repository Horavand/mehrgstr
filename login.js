export async function onRequestPost({ request, env }) {
  const data = await request.json().catch(() => ({}));
  const password = data.password || "";

  // Change this password!
  const CORRECT_PASSWORD = "mehrgostar2026";

  if (password !== CORRECT_PASSWORD) {
    return new Response(JSON.stringify({ error: "رمز اشتباه است" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  const token = crypto.randomUUID();
  const expires = Date.now() + 4 * 60 * 60 * 1000; // 4 hours

  // Store token in KV (or you can use cookies)
  let tokens = {};
  try {
    tokens = await env.TOKENS.get("all", "json") || {};
  } catch (e) {}
  tokens[token] = expires;
  await env.TOKENS.put("all", JSON.stringify(tokens));

  return new Response(JSON.stringify({ token }), {
    headers: { "Content-Type": "application/json" }
  });
}
