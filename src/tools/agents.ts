import { getMistralClient } from "../services/api-client.js";
import type { Agent, Conversation, Message } from "../types.js";
import type { CreateAgentInput, UpdateAgentInput, CreateConversationInput, AppendConversationInput } from "../schemas/index.js";

interface ConversationResponse { conversation_id: string; outputs: Message[]; }
interface ConversationHistory { messages: Message[]; }

export async function listAgents(page = 0, pageSize = 100): Promise<string> {
  const client = getMistralClient();
  const response = await client.get<{ data: Agent[] }>("/v1/agents", { page, page_size: pageSize });
  let result = `## Agents\n\n**Total**: ${response.data.length}\n\n`;
  if (response.data.length === 0) return result + "*No agents found.*\n";
  result += `| Name | ID | Model |\n|------|-----|-------|\n`;
  for (const a of response.data) result += `| ${a.name} | ${a.id.slice(0, 12)}... | ${a.model} |\n`;
  return result;
}

export async function getAgent(agentId: string): Promise<string> {
  const client = getMistralClient();
  const a = await client.get<Agent>(`/v1/agents/${encodeURIComponent(agentId)}`);
  return `## Agent: ${a.name}\n\n- **ID**: ${a.id}\n- **Model**: ${a.model}\n- **Description**: ${a.description || "-"}\n- **Instructions**: ${a.instructions || "-"}\n`;
}

export async function createAgent(params: CreateAgentInput): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = { name: params.name, model: params.model, instructions: params.instructions, description: params.description, tools: params.tools };
  Object.keys(requestBody).forEach(k => { if (requestBody[k] === undefined) delete requestBody[k]; });
  const a = await client.post<Agent>("/v1/agents", requestBody);
  return `## Agent Created\n\n- **ID**: ${a.id}\n- **Name**: ${a.name}\n- **Model**: ${a.model}\n`;
}

export async function updateAgent(params: UpdateAgentInput): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = { name: params.name, instructions: params.instructions, description: params.description };
  Object.keys(requestBody).forEach(k => { if (requestBody[k] === undefined) delete requestBody[k]; });
  const a = await client.patch<Agent>(`/v1/agents/${encodeURIComponent(params.agent_id)}`, requestBody);
  return `## Agent Updated\n\n- **ID**: ${a.id}\n- **Name**: ${a.name}\n`;
}

export async function deleteAgent(agentId: string): Promise<string> {
  const client = getMistralClient();
  await client.delete(`/v1/agents/${encodeURIComponent(agentId)}`);
  return `## Agent Deleted\n\n- **ID**: ${agentId}\n`;
}

export async function updateAgentVersion(agentId: string, version: number): Promise<string> {
  const client = getMistralClient();
  const a = await client.patch<Agent>(`/v1/agents/${encodeURIComponent(agentId)}/version?version=${version}`, {});
  return `## Agent Version Updated\n\n- **ID**: ${a.id}\n- **Version**: ${a.version}\n`;
}

export async function listConversations(page = 0, pageSize = 100): Promise<string> {
  const client = getMistralClient();
  const response = await client.get<Conversation[]>("/v1/conversations", { page, page_size: pageSize });
  let result = `## Conversations\n\n**Total**: ${response.length}\n\n`;
  if (response.length === 0) return result + "*No conversations found.*\n";
  result += `| ID | Agent ID | Created |\n|-----|----------|----------|\n`;
  for (const c of response) result += `| ${c.id.slice(0, 12)}... | ${c.agent_id || "-"} | ${new Date(c.created_at * 1000).toLocaleDateString()} |\n`;
  return result;
}

export async function getConversation(conversationId: string): Promise<string> {
  const client = getMistralClient();
  const c = await client.get<Conversation>(`/v1/conversations/${encodeURIComponent(conversationId)}`);
  return `## Conversation\n\n- **ID**: ${c.id}\n- **Agent ID**: ${c.agent_id || "-"}\n- **Created**: ${new Date(c.created_at * 1000).toISOString()}\n`;
}

export async function createConversation(params: CreateConversationInput): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = { inputs: params.messages };
  if (params.agent_id) requestBody.agent_id = params.agent_id;
  if (params.model) requestBody.model = params.model;
  const response = await client.post<ConversationResponse>("/v1/conversations", requestBody);
  let result = `## Conversation Created\n\n- **ID**: ${response.conversation_id}\n\n### Response\n\n`;
  for (const m of response.outputs) if (m.role === "assistant" && m.content) result += `${m.content}\n`;
  return result;
}

export async function appendConversation(params: AppendConversationInput): Promise<string> {
  const client = getMistralClient();
  const response = await client.post<ConversationResponse>(`/v1/conversations/${encodeURIComponent(params.conversation_id)}`, { inputs: params.messages });
  let result = `## Conversation Updated\n\n- **ID**: ${response.conversation_id}\n\n### Response\n\n`;
  for (const m of response.outputs) if (m.role === "assistant" && m.content) result += `${m.content}\n`;
  return result;
}

export async function getConversationHistory(conversationId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.get<ConversationHistory>(`/v1/conversations/${encodeURIComponent(conversationId)}/history`);
  let result = `## Conversation History\n\n`;
  for (const m of response.messages) result += `**${m.role}**: ${m.content || "[tool call]"}\n\n`;
  return result;
}

export async function getConversationMessages(conversationId: string): Promise<string> {
  return getConversationHistory(conversationId);
}

export async function deleteConversation(conversationId: string): Promise<string> {
  const client = getMistralClient();
  await client.delete(`/v1/conversations/${encodeURIComponent(conversationId)}`);
  return `## Conversation Deleted\n\n- **ID**: ${conversationId}\n`;
}
