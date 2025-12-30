import FormData from "form-data";
import { getMistralClient } from "../services/api-client.js";
import type { FileObject, FileList } from "../types.js";
import type { UploadFileInput } from "../schemas/index.js";

export async function listFiles(page = 0, pageSize = 100, purpose?: string): Promise<string> {
  const client = getMistralClient();
  const params: Record<string, unknown> = { page, page_size: pageSize };
  if (purpose) params.purpose = purpose;
  const response = await client.get<FileList>("/v1/files", params);
  return formatFileList(response);
}

export async function getFile(fileId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.get<FileObject>(`/v1/files/${encodeURIComponent(fileId)}`);
  return formatFileObject(response);
}

export async function deleteFile(fileId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.delete<{ id: string; deleted: boolean }>(`/v1/files/${encodeURIComponent(fileId)}`);
  return `## File Deleted\n\n- **ID**: ${response.id}\n- **Deleted**: ${response.deleted}\n`;
}

export async function downloadFile(fileId: string): Promise<string> {
  const client = getMistralClient();
  const buffer = await client.downloadFile(`/v1/files/${encodeURIComponent(fileId)}/content`);
  try {
    return `## File Content\n\n\`\`\`\n${buffer.toString("utf-8")}\n\`\`\``;
  } catch {
    return `## File Content (Base64)\n\n${buffer.toString("base64")}`;
  }
}

export async function getSignedUrl(fileId: string, expiry = 24): Promise<string> {
  const client = getMistralClient();
  const response = await client.get<{ url: string; expires_at: number }>(`/v1/files/${encodeURIComponent(fileId)}/url`, { expiry });
  return `## Signed URL\n\n- **URL**: ${response.url}\n- **Expires**: ${new Date(response.expires_at * 1000).toISOString()}\n`;
}

export async function uploadFile(params: UploadFileInput): Promise<string> {
  const client = getMistralClient();
  const formData = new FormData();
  let content: Buffer;
  try {
    content = Buffer.from(params.file_content, "base64");
  } catch {
    content = Buffer.from(params.file_content, "utf-8");
  }
  formData.append("file", content, { filename: params.filename });
  formData.append("purpose", params.purpose);
  const response = await client.uploadFile<FileObject>("/v1/files", formData);
  return formatFileObject(response, true);
}

function formatFileList(response: FileList): string {
  let result = `## Files\n\n**Total**: ${response.data.length}\n\n`;
  if (response.data.length === 0) return result + "*No files found.*\n";
  result += `| Filename | ID | Purpose | Size |\n|----------|-----|---------|------|\n`;
  for (const f of response.data) {
    result += `| ${f.filename} | ${f.id.slice(0, 12)}... | ${f.purpose} | ${f.bytes || 0} bytes |\n`;
  }
  return result;
}

function formatFileObject(file: FileObject, isNew = false): string {
  return `## ${isNew ? "File Uploaded" : "File Details"}\n\n` +
    `- **ID**: ${file.id}\n- **Filename**: ${file.filename}\n- **Purpose**: ${file.purpose}\n` +
    `- **Size**: ${file.bytes || 0} bytes\n- **Created**: ${new Date(file.created_at * 1000).toISOString()}\n`;
}
