import { ChatOpenAI } from "@langchain/openai";

export const llm = new ChatOpenAI({
  model: "mistralai/mixtral-8x7b-instruct",
  temperature: 0,

  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
  },
});