// Gemini API client
const GEMINI_MODEL = "gemini-2.5-flash";

export async function callGemini(system, user) {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error("NEXT_PUBLIC_GEMINI_API_KEY environment variable is not set");
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system: system,
        contents: [
          {
            role: "user",
            parts: [{ text: user }],
          },
        ],
        generationConfig: {
          maxOutputTokens: 2048,
          temperature: 0.7,
        },
      }),
    }
  );

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(
      `Gemini API request failed (${res.status}): ${
        errorData.error?.message || "Unknown error"
      }`
    );
  }

  const data = await res.json();
  
  if (!data.candidates || !data.candidates[0]) {
    throw new Error("No response from Gemini API");
  }

  const textParts = data.candidates[0].content?.parts || [];
  return textParts
    .filter((p) => p.text)
    .map((p) => p.text)
    .join("\n")
    .trim();
}

export function parseJSON(text) {
  let t = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const s = t.indexOf("{");
  const e = t.lastIndexOf("}");
  if (s !== -1 && e !== -1) t = t.slice(s, e + 1);
  return JSON.parse(t);
}
