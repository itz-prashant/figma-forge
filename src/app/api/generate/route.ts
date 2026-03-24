import { NextRequest } from "next/server";
import  prisma  from "@/lib/prisma";
import { runChain } from "@/lib/ai/chain";
import { buildUserPrompt } from "@/lib/ai/prompt";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { pageId, message } = body;

    if (!pageId) {
      return new Response("Missing pageId", { status: 400 });
    }

    // 🔥 1. PAGE
    const page = await prisma.page.findUnique({
      where: { id: pageId },
      include: { messages: true },
    });

    if (!page) {
      return new Response("Page not found", { status: 404 });
    }

    let userInput = "";

    // 🔥 2. FIRST GENERATION
    if (!message) {
      userInput = buildUserPrompt({
        figmaUrl: page.figmaUrl,
        pageName: page.pageName || "",
        userMessage: page.prompt || "",
      });
    } else {
      userInput = message;

      // save user msg
      await prisma.message.create({
        data: {
          pageId,
          role: "user",
          content: message,
        },
      });
    }

    // 🔥 3. REFRESH MESSAGES
    let messages = await prisma.message.findMany({
      where: { pageId },
      orderBy: { createdAt: "asc" },
    });

    // 🔥 4. AUTO SUMMARY (REAL WORLD)
    if (messages.length > 12) {
      const oldMessages = messages.slice(0, messages.length - 6);

      const summaryPrompt = `
Summarize this conversation for future context.
Focus on:
- UI structure
- components created
- design decisions

${oldMessages.map(m => `${m.role}: ${m.content}`).join("\n")}
      `;

      const summary = await runChain([
        { role: "user", content: summaryPrompt },
      ]);

      await prisma.page.update({
        where: { id: pageId },
        data: { summary },
      });

      // delete old messages
      const idsToDelete = oldMessages.map(m => m.id);

      await prisma.message.deleteMany({
        where: { id: { in: idsToDelete } },
      });

      // reload messages
      messages = await prisma.message.findMany({
        where: { pageId },
        orderBy: { createdAt: "asc" },
      });
    }

    // 🔥 5. BUILD FINAL CONTEXT
    const finalMessages = [];

    // 👉 add summary
    if (page.summary) {
      finalMessages.push({
        role: "user",
        content: `Previous context:\n${page.summary}`,
      });
    }

    // 👉 recent messages
    finalMessages.push(
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }))
    );

    // 👉 new input
    finalMessages.push({
      role: "user",
      content: userInput,
    });

    // 🔥 6. LLM CALL
    const encoder = new TextEncoder();

const stream = new ReadableStream({
  async start(controller) {
    let fullResponse = "";

    const result = await runChain(finalMessages); // 👈 abhi simple rakhte hain

    // simulate streaming (later real streaming karenge)
    for (let i = 0; i < result.length; i++) {
      const chunk = result[i];
      fullResponse += chunk;

      controller.enqueue(encoder.encode(chunk));

      await new Promise((r) => setTimeout(r, 5)); // typing effect
    }

    // save final
    await prisma.message.create({
      data: {
        pageId,
        role: "assistant",
        content: fullResponse,
      },
    });

    await prisma.page.update({
      where: { id: pageId },
      data: {
        generatedCode: fullResponse,
      },
    });

    controller.close();
  },
});

    return new Response(stream);

  } catch (err) {
    console.error(err);
    return new Response("error", { status: 500 });
  }
}