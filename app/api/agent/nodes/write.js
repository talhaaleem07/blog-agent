import { writeTask } from "@/lib/agent/orchestrator";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body?.title?.trim() || !body?.subtitle || !Array.isArray(body.sections)) {
    return new Response(JSON.stringify({ success: false, error: "Missing title, subtitle, or sections" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const result = await writeTask({
      title: body.title.trim(),
      subtitle: String(body.subtitle),
      sections: body.sections,
    });
    return new Response(JSON.stringify({ success: true, result }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error?.message ?? "Write failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
