import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      companyName,
      website,
      template,
      firstName,
      customInstructions,
      outreachType,
    } = body;

    if (!template) {
      return NextResponse.json({
        error:
          "No outreach template detected.",
      });
    }

    const prompt = `
You are an elite AI SDR assistant.

Generate a highly personalized ${
      outreachType === "linkedin"
        ? "LinkedIn outreach message"
        : "cold email"
    }.

COMPANY:
${companyName}

WEBSITE:
${website}

FIRST NAME:
${firstName}

USER TEMPLATE:
${template}

CUSTOM USER INSTRUCTIONS:
${customInstructions || "None"}

IMPORTANT:

- Make EACH outreach unique
- Personalize specifically to the company
- Mention their niche/product naturally
- Use first name only
- Keep human tone
- Avoid generic wording
- Follow user instructions
- Do not explain anything
- Output ONLY final outreach
`;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",

          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },

        body: JSON.stringify({
          model:
            "llama-3.3-70b-versatile",

          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],

          temperature: 1,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({
        error:
          data?.error?.message ||
          "Groq API failed.",
      });
    }

    const output =
      data?.choices?.[0]?.message
        ?.content;

    if (!output) {
      return NextResponse.json({
        error:
          "AI generated empty response.",
      });
    }

    return NextResponse.json({
      output,
    });
  } catch (error: any) {
    return NextResponse.json({
      error:
        error.message ||
        "Server error.",
    });
  }
}