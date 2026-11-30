export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();
    const { firstName, lastName, phone, email, type, message } = data;

    if (!firstName || !lastName || !phone) {
      return new Response(JSON.stringify({ error: "فیلدهای ضروری را پر کنید" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const submission = {
      id: crypto.randomUUID(),
      firstName: String(firstName).slice(0, 50),
      lastName: String(lastName).slice(0, 50),
      phone: String(phone).slice(0, 20),
      email: String(email || "").slice(0, 100),
      type: String(type || "").slice(0, 50),
      message: String(message || "").slice(0, 500),
      createdAt: new Date().toISOString()
    };

    // Load existing
    let submissions = [];
    try {
      const existing = await env.SUBMISSIONS.get("all", "json");
      if (Array.isArray(existing)) submissions = existing;
    } catch (e) {}

    submissions.unshift(submission);
    // Keep last 200
    if (submissions.length > 200) submissions = submissions.slice(0, 200);

    await env.SUBMISSIONS.put("all", JSON.stringify(submissions));

    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "خطای سرور" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
