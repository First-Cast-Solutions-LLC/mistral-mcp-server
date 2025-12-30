import FormData from "form-data";
import { getMistralClient } from "../services/api-client.js";
import type { OCRResponse, ClassificationResponse, TranscriptionResponse } from "../types.js";
import type { OCRInput, ModerationInput, ChatModerationInput, ClassificationInput, TranscriptionInput } from "../schemas/index.js";

export async function performOCR(params: OCRInput): Promise<string> {
  const client = getMistralClient();
  const document: Record<string, unknown> = {};
  if (params.document_url) { document.type = "document_url"; document.document_url = params.document_url; }
  else if (params.image_url) { document.type = "image_url"; document.image_url = params.image_url; }
  else if (params.base64_data) { document.type = "base64"; document.data = params.base64_data; }
  const requestBody: Record<string, unknown> = { model: params.model, document, include_image_base64: params.include_image_base64 };
  if (params.pages) requestBody.pages = params.pages;
  const response = await client.post<OCRResponse>("/v1/ocr", requestBody);
  let result = `## OCR Result\n\n**Model**: ${response.model}\n**Pages**: ${response.pages.length}\n\n`;
  for (const page of response.pages) {
    result += `### Page ${page.index + 1}\n\n${page.markdown}\n\n`;
  }
  result += `### Usage\n- Prompt tokens: ${response.usage.prompt_tokens}\n- Total: ${response.usage.total_tokens}\n`;
  return result;
}

export async function moderateText(params: ModerationInput): Promise<string> {
  const client = getMistralClient();
  const response = await client.post<ClassificationResponse>("/v1/moderations", { model: params.model, inputs: params.inputs });
  return formatModerationResponse(response);
}

export async function moderateChat(params: ChatModerationInput): Promise<string> {
  const client = getMistralClient();
  const response = await client.post<ClassificationResponse>("/v1/chat/moderations", { model: params.model, inputs: params.messages });
  return formatModerationResponse(response);
}

export async function classifyText(params: ClassificationInput): Promise<string> {
  const client = getMistralClient();
  const response = await client.post<ClassificationResponse>("/v1/classifications", { model: params.model, inputs: params.inputs });
  return formatClassificationResponse(response);
}

export async function classifyChat(params: ClassificationInput): Promise<string> {
  const client = getMistralClient();
  const response = await client.post<ClassificationResponse>("/v1/chat/classifications", { model: params.model, inputs: params.inputs });
  return formatClassificationResponse(response);
}

export async function transcribeAudio(params: TranscriptionInput): Promise<string> {
  const client = getMistralClient();
  const formData = new FormData();
  const content = Buffer.from(params.file_content, "base64");
  formData.append("file", content, { filename: params.filename });
  formData.append("model", params.model);
  if (params.language) formData.append("language", params.language);
  if (params.prompt) formData.append("prompt", params.prompt);
  const response = await client.uploadFile<TranscriptionResponse>("/v1/audio/transcriptions", formData);
  let result = `## Transcription Result\n\n**Model**: ${response.model}\n`;
  if (response.language) result += `**Language**: ${response.language}\n`;
  result += `\n### Transcript\n\n${response.text}\n`;
  if (response.segments?.length) {
    result += `\n### Segments\n\n`;
    for (const seg of response.segments) {
      result += `- [${seg.start.toFixed(2)}s - ${seg.end.toFixed(2)}s]: ${seg.text}\n`;
    }
  }
  return result;
}

function formatModerationResponse(response: ClassificationResponse): string {
  let result = `## Moderation Result\n\n**Model**: ${response.model}\n\n`;
  for (let i = 0; i < response.results.length; i++) {
    const r = response.results[i];
    const flagged = Object.entries(r.categories).filter(([, v]) => v).map(([k]) => k);
    result += `### Input ${i + 1}\n- **Flagged Categories**: ${flagged.length ? flagged.join(", ") : "None"}\n\n`;
  }
  return result;
}

function formatClassificationResponse(response: ClassificationResponse): string {
  let result = `## Classification Result\n\n**Model**: ${response.model}\n\n`;
  for (let i = 0; i < response.results.length; i++) {
    const r = response.results[i];
    result += `### Input ${i + 1}\n`;
    const sorted = Object.entries(r.category_scores).sort((a, b) => b[1] - a[1]);
    for (const [cat, score] of sorted.slice(0, 5)) {
      result += `- ${cat}: ${(score * 100).toFixed(1)}%\n`;
    }
    result += "\n";
  }
  return result;
}
