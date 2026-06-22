// Gemini API client for agent
// Handles all communication with Google Gemini API

const GEMINI_MODEL = "gemini-2.5-flash";

export async function callGemini(systemPrompt, userPrompt, options = {}) {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("NEXT_PUBLIC_GEMINI_API_KEY environment variable is not set");
  }

  const {
    temperature = 0.7,
    maxTokens = 2048,
  } = options;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const payload = {
    system: systemPrompt,
    contents: [
      {
        role: "user",
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature: temperature,
    },
  };

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage = errorData?.error?.message || `HTTP ${response.status}`;
    throw new Error(`Gemini API Error: ${errorMessage}`);
  }

  const data = await response.json();

  if (!data.candidates || !data.candidates[0]) {
    throw new Error("No response content from Gemini API");
  }

  const textContent = data.candidates[0].content?.parts
    ?.filter((part) => part.text)
    ?.map((part) => part.text)
    ?.join("\n")
    ?.trim();

  if (!textContent) {
    throw new Error("No text in Gemini API response");
  }

  return textContent;
}

export function extractJSON(text) {
  // Remove markdown code fences
  let cleaned = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

  // Find JSON object
  const startIdx = cleaned.indexOf("{");
  const endIdx = cleaned.lastIndexOf("}");

  if (startIdx === -1 || endIdx === -1) {
    throw new Error("No JSON object found in response");
  }

  const jsonStr = cleaned.slice(startIdx, endIdx + 1);

  try {
    return JSON.parse(jsonStr);
  } catch (e) {
    throw new Error(`Failed to parse JSON: ${e.message}`);
  }
}
