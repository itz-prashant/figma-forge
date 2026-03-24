import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

// ⚠️ yaha tu apna LLM use karega (temporary mock abhi)
async function fakeLLMStream(prompt: string) {
  const text = `
<div class="flex items-center justify-center h-screen">
  <button class="bg-blue-500 text-white px-4 py-2 rounded">
    Click Me
  </button>
</div>
`;

  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      for (let i = 0; i < text.length; i++) {
        const chunk = text[i];
        controller.enqueue(encoder.encode(chunk));
        await new Promise((r) => setTimeout(r, 10));
      }
      controller.close();
    },
  });
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { pageId } = await req.json();

    if (!pageId) {
      return NextResponse.json({ error: "Missing pageId" }, { status: 400 });
    }

    // 🔥 secure fetch
    const page = await prisma.page.findFirst({
      where: {
        id: pageId,
        project: {
          userId: session.user.id,
        },
      },
    });

    if (!page) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    // 🧠 prompt build
    const finalPrompt = `
You are a senior frontend developer.

Convert this UI into React + Tailwind.

Figma URL: ${page.figmaUrl}
Page Name: ${page.pageName || ""}
User Instruction: ${page.prompt || ""}

Return ONLY code.
`;

    // 🔥 STREAM START
    const stream = await fakeLLMStream(finalPrompt);

    // 🔥 collect full response for DB save
    let fullText = "";

    const reader = stream.getReader();
    const decoder = new TextDecoder();

    const newStream = new ReadableStream({
      async start(controller) {
        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          const chunk = decoder.decode(value);
          fullText += chunk;

          controller.enqueue(value);
        }

        controller.close();

        // ✅ save final code
        await prisma.page.update({
          where: { id: page.id },
          data: {
            generatedCode: fullText,
          },
        });
      },
    });

    return new Response(newStream, {
      headers: {
        "Content-Type": "text/plain",
      },
    });
  } catch (error) {
    console.error("GENERATE_ERROR:", error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
