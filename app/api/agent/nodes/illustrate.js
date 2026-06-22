import { illustrateTask } from "@/lib/agent/orchestrator";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body?.title?.trim() || !body?.tone) {
    return new Response(JSON.stringify({ success: false, error: "Missing title or tone" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const result = await illustrateTask({
      title: body.title.trim(),
      tone: String(body.tone),
    });
    return new Response(JSON.stringify({ success: true, result }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error?.message ?? "Illustrate failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
