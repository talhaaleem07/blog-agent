export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body?.markdown) {
    return new Response(JSON.stringify({ success: false, error: "Missing markdown content" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Compose is currently a no-op in the current orchestrator.
  return new Response(JSON.stringify({ success: true, result: { markdown: body.markdown } }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
