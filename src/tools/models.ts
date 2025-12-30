import { getMistralClient } from "../services/api-client.js";
import type { ModelList, ModelCard } from "../types.js";

export async function listModels(): Promise<string> {
  const client = getMistralClient();
  const response = await client.get<ModelList>("/v1/models");
  return formatModelList(response);
}

export async function getModel(modelId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.get<ModelCard>(`/v1/models/${encodeURIComponent(modelId)}`);
  return formatModelCard(response);
}

export async function deleteModel(modelId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.delete<{ id: string; deleted: boolean }>(`/v1/models/${encodeURIComponent(modelId)}`);
  return `## Model Deleted\n\n- **ID**: ${response.id}\n- **Deleted**: ${response.deleted}\n`;
}

export async function updateFineTunedModel(modelId: string, name?: string, description?: string): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = {};
  if (name) requestBody.name = name;
  if (description) requestBody.description = description;
  const response = await client.patch<ModelCard>(`/v1/fine_tuning/models/${encodeURIComponent(modelId)}`, requestBody);
  return formatModelCard(response);
}

export async function archiveFineTunedModel(modelId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.post<{ id: string; archived: boolean }>(`/v1/fine_tuning/models/${encodeURIComponent(modelId)}/archive`);
  return `## Model Archived\n\n- **ID**: ${response.id}\n- **Archived**: ${response.archived}\n`;
}

export async function unarchiveFineTunedModel(modelId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.delete<{ id: string; archived: boolean }>(`/v1/fine_tuning/models/${encodeURIComponent(modelId)}/archive`);
  return `## Model Unarchived\n\n- **ID**: ${response.id}\n- **Archived**: ${response.archived}\n`;
}

function formatModelList(response: ModelList): string {
  let result = `## Available Models\n\n**Total Models**: ${response.data.length}\n\n`;
  const baseModels = response.data.filter(m => m.type !== "fine-tuned");
  const fineTunedModels = response.data.filter(m => m.type === "fine-tuned");
  if (baseModels.length > 0) {
    result += `### Base Models (${baseModels.length})\n\n| Model ID | Max Context | Capabilities |\n|----------|-------------|---------------|\n`;
    for (const model of baseModels) {
      const caps = getCapabilityFlags(model.capabilities);
      result += `| ${model.id} | ${model.max_context_length.toLocaleString()} | ${caps} |\n`;
    }
    result += "\n";
  }
  if (fineTunedModels.length > 0) {
    result += `### Fine-Tuned Models (${fineTunedModels.length})\n\n| Model ID | Name | Archived |\n|----------|------|----------|\n`;
    for (const model of fineTunedModels) {
      result += `| ${model.id} | ${model.name || "-"} | ${model.archived ? "Yes" : "No"} |\n`;
    }
  }
  return result;
}

function formatModelCard(model: ModelCard): string {
  let result = `## Model Details: ${model.id}\n\n`;
  result += `- **ID**: ${model.id}\n- **Type**: ${model.type || "base"}\n- **Owned By**: ${model.owned_by}\n`;
  result += `- **Created**: ${new Date(model.created * 1000).toISOString()}\n`;
  if (model.name) result += `- **Name**: ${model.name}\n`;
  result += `- **Max Context**: ${model.max_context_length.toLocaleString()} tokens\n\n`;
  result += `### Capabilities\n- Chat: ${model.capabilities.completion_chat ? "✓" : "✗"}\n`;
  result += `- FIM: ${model.capabilities.completion_fim ? "✓" : "✗"}\n- Functions: ${model.capabilities.function_calling ? "✓" : "✗"}\n`;
  result += `- Vision: ${model.capabilities.vision ? "✓" : "✗"}\n- Fine-Tuning: ${model.capabilities.fine_tuning ? "✓" : "✗"}\n`;
  return result;
}

function getCapabilityFlags(capabilities: ModelCard["capabilities"]): string {
  const flags: string[] = [];
  if (capabilities.completion_chat) flags.push("Chat");
  if (capabilities.completion_fim) flags.push("FIM");
  if (capabilities.function_calling) flags.push("Functions");
  if (capabilities.vision) flags.push("Vision");
  return flags.join(", ") || "None";
}
