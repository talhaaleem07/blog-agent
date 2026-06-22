import { NextResponse } from "next/server";
import { runBlogPipeline, regenerateIllustration } from "@/lib/agent/orchestrator";

const noop = () => {};

export async function POST(request) {
  const body = await request.json().catch(() => null);

  if (!body?.title?.trim()) {
    return NextResponse.json(
      { success: false, error: "Missing request body or title" },
      { status: 400 }
    );
  }

  const title = String(body.title).trim();
  const action = body.action === "reillustrate" ? "reillustrate" : "generate";

  try {
    if (action === "reillustrate") {
      const result = await regenerateIllustration(
        title,
        body.tone || "thoughtful",
        noop,
        noop,
        noop
      );

      return NextResponse.json(result, {
        status: result.success ? 200 : 500,
      });
    }

    const result = await runBlogPipeline(title, noop, noop, noop);
    return NextResponse.json(result, {
      status: result.success ? 200 : 500,
    });
  } catch (error) {
    const message = error?.message || "Unexpected server error";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
