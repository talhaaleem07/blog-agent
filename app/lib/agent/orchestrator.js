import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { entrypoint, task } from "@langchain/langgraph";

const GEMINI_MODEL = "gemini-2.5-flash";

function getApiKey() {
  const apiKey = process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key is not set. Set GOOGLE_API_KEY, GEMINI_API_KEY, or NEXT_PUBLIC_GEMINI_API_KEY.");
  }
  return apiKey;
}

function getGeminiClient() {
  return new ChatGoogleGenerativeAI({
    model: GEMINI_MODEL,
    apiKey: getApiKey(),
  });
}

const planSchema = {
  title: "PlanResult",
  type: "object",
  properties: {
    subtitle: { type: "string" },
    tone: { type: "string" },
    tags: {
      type: "array",
      items: { type: "string" },
    },
    sections: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: ["subtitle", "tone", "tags", "sections"],
};

const illustrationSchema = {
  title: "IllustrationResult",
  type: "object",
  properties: {
    palette: {
      type: "array",
      items: { type: "string" },
      minItems: 3,
      maxItems: 3,
    },
    eyebrow: { type: "string" },
  },
  required: ["palette", "eyebrow"],
};

async function generatePlan(title) {
  const llm = getGeminiClient();
  const planRunnable = llm.withStructuredOutput(planSchema);

  const response = await planRunnable.invoke([
    new SystemMessage({
      content: "You are a sharp blog editor. Reply with ONLY valid JSON, no prose, no code fences.",
    }),
    new HumanMessage({
      content: `Plan a blog post.
Title: "${title}"
Return: {"subtitle":"one-line deck","tone":"adjective","tags":["t1","t2","t3"],"sections":["Heading 1","Heading 2","Heading 3","Heading 4"]}`,
    }),
  ], {
    maxOutputTokens: 1024,
    temperature: 0.7,
  });

  return response;
}

async function generateWrite({ title, subtitle, sections }) {
  const llm = getGeminiClient();

  const response = await llm.invoke([
    new SystemMessage({
      content:
        "You are an expert blog writer. Write in plain, human, conversational English. Short sentences are fine. No clichés like 'dive into', 'leverage', 'in today's world', 'game-changing'. Output GitHub-flavored markdown only — no title H1, no frontmatter, no commentary.",
    }),
    new HumanMessage({
      content: `Write a ~600 word blog post.
Title: "${title}"
Angle: ${subtitle}
Use these as ## section headings: ${sections.join(" | ")}
Open with a short hook paragraph before the first heading. End with a brief takeaway.`,
    }),
  ], {
    maxOutputTokens: 2048,
    temperature: 0.8,
  });

  return typeof response?.content === "string" ? response.content : String(response?.content ?? "");
}

async function generateIllustration({ title, tone }) {
  const llm = getGeminiClient();
  const illustrateRunnable = llm.withStructuredOutput(illustrationSchema);

  const response = await illustrateRunnable.invoke([
    new SystemMessage({
      content: "You are an art director. Reply with ONLY valid JSON, no prose, no code fences.",
    }),
    new HumanMessage({
      content: `Pick a harmonious 3-color palette and a one or two word eyebrow label for a blog post.
Title: "${title}"
Tone: ${tone || "thoughtful"}
Return: {"palette":["#hex","#hex","#hex"],"eyebrow":"WORD"}`,
    }),
  ], {
    maxOutputTokens: 256,
    temperature: 0.7,
  });

  return response;
}

const planTask = task("plan", generatePlan);
const writeTask = task("write", generateWrite);
const illustrateTask = task("illustrate", generateIllustration);

const blogWorkflow = entrypoint("blogWorkflow", async ({ title, callbacks } = {}) => {
  callbacks?.onNodeStart?.("plan");
  const plan = await planTask(title);
  callbacks?.onNodeComplete?.("plan");

  callbacks?.onNodeStart?.("write");
  const markdown = await writeTask({
    title,
    subtitle: plan.subtitle || "",
    sections: Array.isArray(plan.sections) ? plan.sections : [],
  });
  callbacks?.onNodeComplete?.("write");

  callbacks?.onNodeStart?.("illustrate");
  const illustration = await illustrateTask({
    title,
    tone: plan.tone || "",
  });
  callbacks?.onNodeComplete?.("illustrate");

  callbacks?.onNodeStart?.("compose");
  callbacks?.onNodeComplete?.("compose");

  return {
    title,
    subtitle: plan.subtitle || "",
    tone: plan.tone || "",
    tags: Array.isArray(plan.tags) ? plan.tags : [],
    sections: Array.isArray(plan.sections) ? plan.sections : [],
    markdown,
    palette: Array.isArray(illustration.palette) ? illustration.palette.slice(0, 3) : [],
    eyebrow: illustration.eyebrow || "Essay",
  };
});

export { planTask, writeTask, illustrateTask, generatePlan, generateWrite, generateIllustration };

export async function runBlogPipeline(title, onNodeStart, onNodeComplete, onError) {
  try {
    const post = await blogWorkflow.invoke({
      title: title.trim(),
      callbacks: { onNodeStart, onNodeComplete },
    });

    return {
      success: true,
      post,
    };
  } catch (error) {
    const message = error?.message || "Pipeline execution failed";
    onError?.(message);
    return {
      success: false,
      error: message,
    };
  }
}

export async function regenerateIllustration(title, tone, onNodeStart, onNodeComplete, onError) {
  try {
    onNodeStart?.("illustrate");
    const illustration = await illustrateTask({
      title: title.trim(),
      tone: tone || "thoughtful",
    });
    onNodeComplete?.("illustrate");

    return {
      success: true,
      palette: Array.isArray(illustration.palette) ? illustration.palette.slice(0, 3) : [],
      eyebrow: illustration.eyebrow || "Essay",
    };
  } catch (error) {
    const message = error?.message || "Illustration regeneration failed";
    onError?.(message);
    return {
      success: false,
      error: message,
    };
  }
}
