import { planTask } from "@/lib/agent/orchestrator";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body?.title?.trim()) {
    return new Response(JSON.stringify({ success: false, error: "Missing title" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const result = await planTask(body.title.trim());
    return new Response(JSON.stringify({ success: true, result }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error?.message ?? "Plan failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
