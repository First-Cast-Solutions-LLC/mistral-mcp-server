import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";

import { initializeMistralClient } from "./services/api-client.js";
import * as schemas from "./schemas/index.js";

import { chatCompletion, fimCompletion, createEmbeddings, agentsCompletion } from "./tools/chat.js";
import { listModels, getModel, deleteModel, updateFineTunedModel, archiveFineTunedModel, unarchiveFineTunedModel } from "./tools/models.js";
import { listFiles, getFile, deleteFile, downloadFile, getSignedUrl, uploadFile } from "./tools/files.js";
import { listFineTuningJobs, getFineTuningJob, createFineTuningJob, cancelFineTuningJob, startFineTuningJob } from "./tools/fine-tuning.js";
import { listBatchJobs, getBatchJob, createBatchJob, cancelBatchJob } from "./tools/batch.js";
import { performOCR, moderateText, moderateChat, classifyText, classifyChat, transcribeAudio } from "./tools/media.js";
import { listAgents, getAgent, createAgent, updateAgent, deleteAgent, updateAgentVersion, listConversations, getConversation, createConversation, appendConversation, getConversationHistory, deleteConversation } from "./tools/agents.js";
import { listLibraries, getLibrary, createLibrary, updateLibrary, deleteLibrary } from "./tools/libraries.js";

const server = new McpServer({ name: "mistral-mcp-server", version: "1.0.0" });

// ============ Chat & Completion Tools ============

server.registerTool("mistral_chat_completion", {
  title: "Mistral Chat Completion",
  description: "Generate chat completions using Mistral AI models with function calling and vision support.",
  inputSchema: schemas.ChatCompletionInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true }
}, async (params: schemas.ChatCompletionInput) => {
  const result = await chatCompletion(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_fim_completion", {
  title: "Mistral FIM Completion",
  description: "Fill-in-the-Middle code completion using Codestral.",
  inputSchema: schemas.FIMCompletionInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true }
}, async (params: schemas.FIMCompletionInput) => {
  const result = await fimCompletion(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_embeddings", {
  title: "Mistral Embeddings",
  description: "Generate text embeddings for semantic search and similarity.",
  inputSchema: schemas.EmbeddingInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
}, async (params: schemas.EmbeddingInput) => {
  const result = await createEmbeddings(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_agents_completion", {
  title: "Mistral Agents Completion",
  description: "Run completions using pre-configured Mistral Agents.",
  inputSchema: schemas.AgentsCompletionInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true }
}, async (params: schemas.AgentsCompletionInput) => {
  const result = await agentsCompletion(params);
  return { content: [{ type: "text", text: result }] };
});


// ============ Model Management Tools ============

server.registerTool("mistral_list_models", {
  title: "List Mistral Models",
  description: "List all available Mistral models with capabilities.",
  inputSchema: schemas.ListModelsInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async () => {
  const result = await listModels();
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_get_model", {
  title: "Get Mistral Model Details",
  description: "Get detailed information about a specific model.",
  inputSchema: schemas.GetModelInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { model_id: string }) => {
  const result = await getModel(params.model_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_delete_model", {
  title: "Delete Fine-Tuned Model",
  description: "Delete a fine-tuned model (permanent).",
  inputSchema: schemas.DeleteModelInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false }
}, async (params: { model_id: string }) => {
  const result = await deleteModel(params.model_id);
  return { content: [{ type: "text", text: result }] };
});

// ============ File Management Tools ============

server.registerTool("mistral_list_files", {
  title: "List Mistral Files",
  description: "List files uploaded to your Mistral account.",
  inputSchema: schemas.ListFilesInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { page?: number; page_size?: number; purpose?: string }) => {
  const result = await listFiles(params.page, params.page_size, params.purpose);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_get_file", {
  title: "Get Mistral File Details",
  description: "Get details about a specific file.",
  inputSchema: schemas.GetFileInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { file_id: string }) => {
  const result = await getFile(params.file_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_upload_file", {
  title: "Upload File to Mistral",
  description: "Upload a file for fine-tuning, batch processing, or OCR.",
  inputSchema: schemas.UploadFileInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: schemas.UploadFileInput) => {
  const result = await uploadFile(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_delete_file", {
  title: "Delete Mistral File",
  description: "Delete a file from your account.",
  inputSchema: schemas.DeleteFileInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false }
}, async (params: { file_id: string }) => {
  const result = await deleteFile(params.file_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_download_file", {
  title: "Download Mistral File",
  description: "Download file contents.",
  inputSchema: schemas.DownloadFileInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { file_id: string }) => {
  const result = await downloadFile(params.file_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_get_signed_url", {
  title: "Get Signed URL",
  description: "Get a temporary download URL for a file.",
  inputSchema: schemas.GetSignedUrlInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: { file_id: string; expiry?: number }) => {
  const result = await getSignedUrl(params.file_id, params.expiry);
  return { content: [{ type: "text", text: result }] };
});


// ============ Fine-Tuning Tools ============

server.registerTool("mistral_list_fine_tuning_jobs", {
  title: "List Fine-Tuning Jobs",
  description: "List fine-tuning jobs.",
  inputSchema: schemas.ListFineTuningJobsInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { page?: number; page_size?: number; model?: string; status?: string; created_by_me?: boolean }) => {
  const result = await listFineTuningJobs(params.page, params.page_size, params.model, params.status, params.created_by_me);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_get_fine_tuning_job", {
  title: "Get Fine-Tuning Job",
  description: "Get details of a fine-tuning job.",
  inputSchema: schemas.GetFineTuningJobInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { job_id: string }) => {
  const result = await getFineTuningJob(params.job_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_create_fine_tuning_job", {
  title: "Create Fine-Tuning Job",
  description: "Create a new fine-tuning job.",
  inputSchema: schemas.CreateFineTuningJobInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: schemas.CreateFineTuningJobInput) => {
  const result = await createFineTuningJob(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_cancel_fine_tuning_job", {
  title: "Cancel Fine-Tuning Job",
  description: "Cancel a running fine-tuning job.",
  inputSchema: schemas.CancelFineTuningJobInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { job_id: string }) => {
  const result = await cancelFineTuningJob(params.job_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_start_fine_tuning_job", {
  title: "Start Fine-Tuning Job",
  description: "Start a validated fine-tuning job.",
  inputSchema: schemas.StartFineTuningJobInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: { job_id: string }) => {
  const result = await startFineTuningJob(params.job_id);
  return { content: [{ type: "text", text: result }] };
});

// ============ Batch Processing Tools ============

server.registerTool("mistral_list_batch_jobs", {
  title: "List Batch Jobs",
  description: "List batch processing jobs.",
  inputSchema: schemas.ListBatchJobsInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { page?: number; page_size?: number; model?: string; status?: string[]; created_by_me?: boolean }) => {
  const result = await listBatchJobs(params.page, params.page_size, params.model, params.status, params.created_by_me);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_get_batch_job", {
  title: "Get Batch Job",
  description: "Get details of a batch job.",
  inputSchema: schemas.GetBatchJobInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { job_id: string }) => {
  const result = await getBatchJob(params.job_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_create_batch_job", {
  title: "Create Batch Job",
  description: "Create a new batch processing job.",
  inputSchema: schemas.CreateBatchJobInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: schemas.CreateBatchJobInput) => {
  const result = await createBatchJob(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_cancel_batch_job", {
  title: "Cancel Batch Job",
  description: "Cancel a batch job.",
  inputSchema: schemas.CancelBatchJobInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { job_id: string }) => {
  const result = await cancelBatchJob(params.job_id);
  return { content: [{ type: "text", text: result }] };
});


// ============ Media Processing Tools ============

server.registerTool("mistral_ocr", {
  title: "Mistral OCR",
  description: "Extract text from documents and images using OCR.",
  inputSchema: schemas.OCRInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
}, async (params: schemas.OCRInput) => {
  const result = await performOCR(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_moderate_text", {
  title: "Moderate Text",
  description: "Check text for safety issues.",
  inputSchema: schemas.ModerationInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
}, async (params: schemas.ModerationInput) => {
  const result = await moderateText(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_moderate_chat", {
  title: "Moderate Chat",
  description: "Check chat messages for safety issues.",
  inputSchema: schemas.ChatModerationInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
}, async (params: schemas.ChatModerationInput) => {
  const result = await moderateChat(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_classify_text", {
  title: "Classify Text",
  description: "Classify text using a fine-tuned classifier.",
  inputSchema: schemas.ClassificationInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
}, async (params: schemas.ClassificationInput) => {
  const result = await classifyText(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_transcribe_audio", {
  title: "Transcribe Audio",
  description: "Transcribe audio files using Voxtral.",
  inputSchema: schemas.TranscriptionInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
}, async (params: schemas.TranscriptionInput) => {
  const result = await transcribeAudio(params);
  return { content: [{ type: "text", text: result }] };
});

// ============ Agent Tools ============

server.registerTool("mistral_list_agents", {
  title: "List Agents",
  description: "List all Mistral agents.",
  inputSchema: schemas.ListAgentsInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { page?: number; page_size?: number }) => {
  const result = await listAgents(params.page, params.page_size);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_get_agent", {
  title: "Get Agent",
  description: "Get details of an agent.",
  inputSchema: schemas.GetAgentInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { agent_id: string }) => {
  const result = await getAgent(params.agent_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_create_agent", {
  title: "Create Agent",
  description: "Create a new Mistral agent.",
  inputSchema: schemas.CreateAgentInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: schemas.CreateAgentInput) => {
  const result = await createAgent(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_update_agent", {
  title: "Update Agent",
  description: "Update an existing agent.",
  inputSchema: schemas.UpdateAgentInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: schemas.UpdateAgentInput) => {
  const result = await updateAgent(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_delete_agent", {
  title: "Delete Agent",
  description: "Delete an agent.",
  inputSchema: schemas.DeleteAgentInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false }
}, async (params: { agent_id: string }) => {
  const result = await deleteAgent(params.agent_id);
  return { content: [{ type: "text", text: result }] };
});


// ============ Conversation Tools ============

server.registerTool("mistral_list_conversations", {
  title: "List Conversations",
  description: "List all conversations.",
  inputSchema: schemas.ListConversationsInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { page?: number; page_size?: number }) => {
  const result = await listConversations(params.page, params.page_size);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_get_conversation", {
  title: "Get Conversation",
  description: "Get conversation details.",
  inputSchema: schemas.GetConversationInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { conversation_id: string }) => {
  const result = await getConversation(params.conversation_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_create_conversation", {
  title: "Create Conversation",
  description: "Create a new conversation with an agent.",
  inputSchema: schemas.CreateConversationInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: schemas.CreateConversationInput) => {
  const result = await createConversation(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_append_conversation", {
  title: "Append to Conversation",
  description: "Add messages to an existing conversation.",
  inputSchema: schemas.AppendConversationInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: schemas.AppendConversationInput) => {
  const result = await appendConversation(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_get_conversation_history", {
  title: "Get Conversation History",
  description: "Get full conversation history.",
  inputSchema: schemas.GetConversationHistoryInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { conversation_id: string }) => {
  const result = await getConversationHistory(params.conversation_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_delete_conversation", {
  title: "Delete Conversation",
  description: "Delete a conversation.",
  inputSchema: schemas.DeleteConversationInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false }
}, async (params: { conversation_id: string }) => {
  const result = await deleteConversation(params.conversation_id);
  return { content: [{ type: "text", text: result }] };
});

// ============ Library Tools ============

server.registerTool("mistral_list_libraries", {
  title: "List Libraries",
  description: "List all document libraries.",
  inputSchema: schemas.ListLibrariesInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async () => {
  const result = await listLibraries();
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_get_library", {
  title: "Get Library",
  description: "Get library details.",
  inputSchema: schemas.GetLibraryInputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
}, async (params: { library_id: string }) => {
  const result = await getLibrary(params.library_id);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_create_library", {
  title: "Create Library",
  description: "Create a new document library.",
  inputSchema: schemas.CreateLibraryInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: schemas.CreateLibraryInput) => {
  const result = await createLibrary(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_update_library", {
  title: "Update Library",
  description: "Update a library.",
  inputSchema: schemas.UpdateLibraryInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
}, async (params: schemas.UpdateLibraryInput) => {
  const result = await updateLibrary(params);
  return { content: [{ type: "text", text: result }] };
});

server.registerTool("mistral_delete_library", {
  title: "Delete Library",
  description: "Delete a library.",
  inputSchema: schemas.DeleteLibraryInputSchema,
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false }
}, async (params: { library_id: string }) => {
  const result = await deleteLibrary(params.library_id);
  return { content: [{ type: "text", text: result }] };
});


// ============ Server Startup ============

async function main() {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    console.error("MISTRAL_API_KEY environment variable is required");
    process.exit(1);
  }
  initializeMistralClient(apiKey);

  const transport = process.env.MCP_TRANSPORT || "stdio";

  if (transport === "http") {
    const port = parseInt(process.env.PORT || "3000", 10);
    const app = express();
    const sessions = new Map<string, StreamableHTTPServerTransport>();

    app.use(express.json());

    app.all("/mcp", async (req: any, res: any) => {
      const sessionId = req.headers["mcp-session-id"] as string || crypto.randomUUID();
      let httpTransport = sessions.get(sessionId);
      if (!httpTransport) {
        httpTransport = new StreamableHTTPServerTransport({ sessionIdGenerator: () => sessionId });
        sessions.set(sessionId, httpTransport);
        await server.connect(httpTransport);
      }
      await httpTransport.handleRequest(req, res);
    });

    app.listen(port, () => {
      console.log(`Mistral MCP Server running on http://localhost:${port}/mcp`);
    });
  } else {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Mistral MCP Server running on stdio");
  }
}

main().catch(console.error);
