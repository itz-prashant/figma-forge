import { llm } from "./llm";
import { SYSTEM_PROMPT } from "./prompt";

import {
  HumanMessage,
  AIMessage,
  SystemMessage,
} from "@langchain/core/messages";

type MessageType = {
  role: "user" | "assistant";
  content: string;
};

export async function runChain(messages: MessageType[]) {
  // 🔥 convert DB messages → LangChain messages
  const formattedMessages = messages.map((m) => {
    if (m.role === "user") {
      return new HumanMessage(m.content);
    }
    return new AIMessage(m.content);
  });

  // 🔥 final message stack
  const finalMessages = [
    new SystemMessage(SYSTEM_PROMPT),
    ...formattedMessages,
  ];

  // 🔥 call LLM
  const response = await llm.invoke(finalMessages);

  return response.content as string;
}