async function checkAuth(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.replace("Bearer ", "").trim();
  if (!token) return false;

  try {
    const tokens = await env.TOKENS.get("all", "json") || {};
    const exp = tokens[token];
    if (exp && exp > Date.now()) return true;
  } catch (e) {}
  return false;
}

export async function onRequestGet({ request, env }) {
  if (!(await checkAuth(request, env))) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  let submissions = [];
  try {
    submissions = await env.SUBMISSIONS.get("all", "json") || [];
  } catch (e) {}

  return new Response(JSON.stringify(submissions), {
    headers: { "Content-Type": "application/json" }
  });
}

export async function onRequestDelete({ request, env }) {
  if (!(await checkAuth(request, env))) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  await env.SUBMISSIONS.put("all", JSON.stringify([]));
  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json" }
  });
}
