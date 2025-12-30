import { getMistralClient } from "../services/api-client.js";
import type { ChatCompletionInput, FIMCompletionInput, EmbeddingInput, AgentsCompletionInput } from "../schemas/index.js";
import type { ChatCompletionResponse, EmbeddingResponse } from "../types.js";

export async function chatCompletion(params: ChatCompletionInput): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = {
    model: params.model, messages: params.messages, temperature: params.temperature,
    top_p: params.top_p, max_tokens: params.max_tokens, safe_prompt: params.safe_prompt,
    random_seed: params.random_seed, tools: params.tools, tool_choice: params.tool_choice,
    response_format: params.response_format, frequency_penalty: params.frequency_penalty,
    presence_penalty: params.presence_penalty, stream: false
  };
  Object.keys(requestBody).forEach(key => { if (requestBody[key] === undefined) delete requestBody[key]; });
  const response = await client.post<ChatCompletionResponse>("/v1/chat/completions", requestBody);
  return formatChatResponse(response);
}

export async function fimCompletion(params: FIMCompletionInput): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = {
    model: params.model, prompt: params.prompt, suffix: params.suffix,
    temperature: params.temperature, top_p: params.top_p, max_tokens: params.max_tokens,
    min_tokens: params.min_tokens, random_seed: params.random_seed, stop: params.stop, stream: false
  };
  Object.keys(requestBody).forEach(key => { if (requestBody[key] === undefined) delete requestBody[key]; });
  const response = await client.post<ChatCompletionResponse>("/v1/fim/completions", requestBody);
  return formatChatResponse(response);
}

export async function createEmbeddings(params: EmbeddingInput): Promise<string> {
  const client = getMistralClient();
  const requestBody = { model: params.model, input: params.input, encoding_format: params.encoding_format };
  const response = await client.post<EmbeddingResponse>("/v1/embeddings", requestBody);
  return formatEmbeddingResponse(response);
}

export async function agentsCompletion(params: AgentsCompletionInput): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = {
    agent_id: params.agent_id, messages: params.messages, temperature: params.temperature,
    max_tokens: params.max_tokens, stream: false
  };
  Object.keys(requestBody).forEach(key => { if (requestBody[key] === undefined) delete requestBody[key]; });
  const response = await client.post<ChatCompletionResponse>("/v1/agents/completions", requestBody);
  return formatChatResponse(response);
}

function formatChatResponse(response: ChatCompletionResponse): string {
  const choice = response.choices[0];
  let result = `## Chat Completion Result\n\n**Model**: ${response.model}\n**ID**: ${response.id}\n**Finish Reason**: ${choice.finish_reason}\n\n`;
  if (choice.message.content) result += `### Response\n\n${choice.message.content}\n\n`;
  if (choice.message.tool_calls?.length) {
    result += `### Tool Calls\n\n`;
    for (const tc of choice.message.tool_calls) {
      result += `- **${tc.function.name}** (ID: ${tc.id}): \`${tc.function.arguments}\`\n`;
    }
    result += "\n";
  }
  result += `### Token Usage\n- Prompt: ${response.usage.prompt_tokens}\n- Completion: ${response.usage.completion_tokens}\n- Total: ${response.usage.total_tokens}\n`;
  return result;
}

function formatEmbeddingResponse(response: EmbeddingResponse): string {
  let result = `## Embedding Result\n\n**Model**: ${response.model}\n**Count**: ${response.data.length}\n\n`;
  for (const e of response.data) {
    result += `### Embedding ${e.index}\n- Dimensions: ${e.embedding.length}\n- First 5: [${e.embedding.slice(0, 5).join(", ")}...]\n\n`;
  }
  result += `### Token Usage\n- Prompt: ${response.usage.prompt_tokens}\n- Total: ${response.usage.total_tokens}\n`;
  return result;
}
