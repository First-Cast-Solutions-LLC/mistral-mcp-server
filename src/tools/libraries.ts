import { getMistralClient } from "../services/api-client.js";
import type { Library } from "../types.js";
import type { CreateLibraryInput, UpdateLibraryInput } from "../schemas/index.js";

export async function listLibraries(): Promise<string> {
  const client = getMistralClient();
  const response = await client.get<{ data: Library[] }>("/v1/libraries");
  let result = `## Libraries\n\n**Total**: ${response.data.length}\n\n`;
  if (response.data.length === 0) return result + "*No libraries found.*\n";
  result += `| Name | ID | Created |\n|------|-----|----------|\n`;
  for (const lib of response.data) result += `| ${lib.name} | ${lib.id.slice(0, 12)}... | ${new Date(lib.created_at * 1000).toLocaleDateString()} |\n`;
  return result;
}

export async function getLibrary(libraryId: string): Promise<string> {
  const client = getMistralClient();
  const lib = await client.get<Library>(`/v1/libraries/${encodeURIComponent(libraryId)}`);
  return `## Library: ${lib.name}\n\n- **ID**: ${lib.id}\n- **Description**: ${lib.description || "-"}\n- **Created**: ${new Date(lib.created_at * 1000).toISOString()}\n`;
}

export async function createLibrary(params: CreateLibraryInput): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = { name: params.name, description: params.description };
  Object.keys(requestBody).forEach(k => { if (requestBody[k] === undefined) delete requestBody[k]; });
  const lib = await client.post<Library>("/v1/libraries", requestBody);
  return `## Library Created\n\n- **ID**: ${lib.id}\n- **Name**: ${lib.name}\n`;
}

export async function updateLibrary(params: UpdateLibraryInput): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = { name: params.name, description: params.description };
  Object.keys(requestBody).forEach(k => { if (requestBody[k] === undefined) delete requestBody[k]; });
  const lib = await client.patch<Library>(`/v1/libraries/${encodeURIComponent(params.library_id)}`, requestBody);
  return `## Library Updated\n\n- **ID**: ${lib.id}\n- **Name**: ${lib.name}\n`;
}

export async function deleteLibrary(libraryId: string): Promise<string> {
  const client = getMistralClient();
  await client.delete(`/v1/libraries/${encodeURIComponent(libraryId)}`);
  return `## Library Deleted\n\n- **ID**: ${libraryId}\n`;
}
