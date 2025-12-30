import { z } from "zod";

// ============ Common Schemas ============

const MessageContentPartSchema = z.object({
  type: z.enum(["text", "image_url"]),
  text: z.string().optional(),
  image_url: z.object({
    url: z.string().url(),
    detail: z.enum(["auto", "low", "high"]).optional()
  }).optional()
}).strict();

const MessageSchema = z.object({
  role: z.enum(["system", "user", "assistant", "tool"]),
  content: z.union([z.string(), z.array(MessageContentPartSchema)]).optional(),
  tool_call_id: z.string().optional(),
  tool_calls: z.array(z.object({
    id: z.string(),
    type: z.literal("function"),
    function: z.object({
      name: z.string(),
      arguments: z.string()
    })
  })).optional()
}).strict();

const ToolSchema = z.object({
  type: z.literal("function"),
  function: z.object({
    name: z.string(),
    description: z.string(),
    parameters: z.record(z.unknown())
  })
}).strict();

// ============ Chat Completion Schemas ============

export const ChatCompletionInputSchema = z.object({
  model: z.string().default("mistral-large-latest").describe("Model ID"),
  messages: z.array(MessageSchema).min(1).describe("Conversation messages"),
  temperature: z.number().min(0).max(1).optional().describe("Sampling temperature"),
  top_p: z.number().min(0).max(1).optional().describe("Nucleus sampling"),
  max_tokens: z.number().int().positive().optional().describe("Max tokens"),
  safe_prompt: z.boolean().default(false).describe("Safety prompt"),
  random_seed: z.number().int().optional().describe("Random seed"),
  tools: z.array(ToolSchema).optional().describe("Available tools"),
  tool_choice: z.union([
    z.enum(["auto", "none", "any", "required"]),
    z.object({ type: z.literal("function"), function: z.object({ name: z.string() }) })
  ]).optional().describe("Tool choice"),
  response_format: z.object({
    type: z.enum(["text", "json_object", "json_schema"]),
    json_schema: z.object({ name: z.string(), schema: z.record(z.unknown()), strict: z.boolean().optional() }).optional()
  }).optional().describe("Response format"),
  frequency_penalty: z.number().min(-2).max(2).default(0).describe("Frequency penalty"),
  presence_penalty: z.number().min(-2).max(2).default(0).describe("Presence penalty")
}).strict();

export type ChatCompletionInput = z.infer<typeof ChatCompletionInputSchema>;

// ============ FIM Completion Schemas ============

export const FIMCompletionInputSchema = z.object({
  model: z.string().default("codestral-latest").describe("Model ID"),
  prompt: z.string().min(1).describe("Code before cursor"),
  suffix: z.string().optional().describe("Code after cursor"),
  temperature: z.number().min(0).max(1).optional().describe("Temperature"),
  top_p: z.number().min(0).max(1).optional().describe("Top P"),
  max_tokens: z.number().int().positive().optional().describe("Max tokens"),
  min_tokens: z.number().int().min(0).optional().describe("Min tokens"),
  random_seed: z.number().int().optional().describe("Random seed"),
  stop: z.union([z.string(), z.array(z.string())]).optional().describe("Stop sequences")
}).strict();

export type FIMCompletionInput = z.infer<typeof FIMCompletionInputSchema>;

// ============ Embedding Schemas ============

export const EmbeddingInputSchema = z.object({
  model: z.string().default("mistral-embed").describe("Model ID"),
  input: z.union([z.string(), z.array(z.string())]).describe("Text(s) to embed"),
  encoding_format: z.literal("float").optional().describe("Encoding format")
}).strict();

export type EmbeddingInput = z.infer<typeof EmbeddingInputSchema>;


// ============ Model Schemas ============

export const ListModelsInputSchema = z.object({}).strict();

export const GetModelInputSchema = z.object({
  model_id: z.string().min(1).describe("Model ID")
}).strict();

export const DeleteModelInputSchema = z.object({
  model_id: z.string().min(1).describe("Fine-tuned model ID to delete")
}).strict();

// ============ File Schemas ============

export const ListFilesInputSchema = z.object({
  page: z.number().int().min(0).default(0).describe("Page number"),
  page_size: z.number().int().min(1).max(100).default(100).describe("Files per page"),
  purpose: z.enum(["fine-tune", "batch", "ocr"]).optional().describe("Filter by purpose")
}).strict();

export const GetFileInputSchema = z.object({
  file_id: z.string().min(1).describe("File ID")
}).strict();

export const DeleteFileInputSchema = z.object({
  file_id: z.string().min(1).describe("File ID to delete")
}).strict();

export const DownloadFileInputSchema = z.object({
  file_id: z.string().min(1).describe("File ID to download")
}).strict();

export const GetSignedUrlInputSchema = z.object({
  file_id: z.string().min(1).describe("File ID"),
  expiry: z.number().int().min(1).max(168).default(24).describe("Expiry in hours")
}).strict();

export const UploadFileInputSchema = z.object({
  file_content: z.string().min(1).describe("Base64 or raw JSONL content"),
  filename: z.string().min(1).describe("Filename"),
  purpose: z.enum(["fine-tune", "batch", "ocr"]).default("fine-tune").describe("Purpose")
}).strict();

export type UploadFileInput = z.infer<typeof UploadFileInputSchema>;

// ============ Fine-Tuning Schemas ============

export const ListFineTuningJobsInputSchema = z.object({
  page: z.number().int().min(0).default(0).describe("Page"),
  page_size: z.number().int().min(1).max(100).default(100).describe("Results per page"),
  model: z.string().optional().describe("Filter by model"),
  status: z.enum(["QUEUED","STARTED","VALIDATING","VALIDATED","RUNNING","FAILED_VALIDATION","FAILED","SUCCESS","CANCELLED","CANCELLATION_REQUESTED"]).optional().describe("Filter by status"),
  created_by_me: z.boolean().default(false).describe("Only my jobs")
}).strict();

export const GetFineTuningJobInputSchema = z.object({
  job_id: z.string().min(1).describe("Job ID")
}).strict();

export const CreateFineTuningJobInputSchema = z.object({
  model: z.string().describe("Base model to fine-tune"),
  training_files: z.array(z.string()).min(1).describe("Training file IDs"),
  validation_files: z.array(z.string()).optional().describe("Validation file IDs"),
  hyperparameters: z.object({
    training_steps: z.number().int().positive().optional(),
    learning_rate: z.number().positive().optional(),
    weight_decay: z.number().min(0).optional(),
    warmup_fraction: z.number().min(0).max(1).optional(),
    epochs: z.number().int().positive().optional()
  }).optional().describe("Hyperparameters"),
  suffix: z.string().max(18).optional().describe("Model name suffix"),
  integrations: z.array(z.object({
    type: z.literal("wandb"), project: z.string(), name: z.string().optional(), api_key: z.string().optional()
  })).optional().describe("Integrations"),
  auto_start: z.boolean().default(true).describe("Auto start"),
  dry_run: z.boolean().default(false).describe("Validate only")
}).strict();

export type CreateFineTuningJobInput = z.infer<typeof CreateFineTuningJobInputSchema>;

export const CancelFineTuningJobInputSchema = z.object({
  job_id: z.string().min(1).describe("Job ID to cancel")
}).strict();

export const StartFineTuningJobInputSchema = z.object({
  job_id: z.string().min(1).describe("Job ID to start")
}).strict();


// ============ Batch Schemas ============

export const ListBatchJobsInputSchema = z.object({
  page: z.number().int().min(0).default(0).describe("Page"),
  page_size: z.number().int().min(1).max(100).default(100).describe("Results per page"),
  model: z.string().optional().describe("Filter by model"),
  status: z.array(z.enum(["QUEUED","RUNNING","SUCCESS","FAILED","TIMEOUT_EXCEEDED","CANCELLATION_REQUESTED","CANCELLED"])).optional().describe("Filter by status"),
  created_by_me: z.boolean().default(false).describe("Only my jobs")
}).strict();

export const GetBatchJobInputSchema = z.object({
  job_id: z.string().min(1).describe("Batch job ID")
}).strict();

export const CreateBatchJobInputSchema = z.object({
  model: z.string().describe("Model"),
  input_files: z.array(z.string()).min(1).describe("Input file IDs"),
  endpoint: z.enum(["/v1/chat/completions", "/v1/embeddings", "/v1/fim/completions"]).describe("Endpoint"),
  metadata: z.record(z.string()).optional().describe("Metadata")
}).strict();

export type CreateBatchJobInput = z.infer<typeof CreateBatchJobInputSchema>;

export const CancelBatchJobInputSchema = z.object({
  job_id: z.string().min(1).describe("Job ID to cancel")
}).strict();

// ============ OCR Schemas ============

export const OCRInputSchema = z.object({
  model: z.string().default("mistral-ocr-latest").describe("OCR model"),
  document_url: z.string().url().optional().describe("Document URL"),
  image_url: z.string().url().optional().describe("Image URL"),
  base64_data: z.string().optional().describe("Base64 document data"),
  pages: z.array(z.number().int().min(0)).optional().describe("Page numbers"),
  include_image_base64: z.boolean().default(false).describe("Include images in response")
}).strict().refine(
  data => data.document_url || data.image_url || data.base64_data,
  "Either document_url, image_url, or base64_data is required"
);

export type OCRInput = z.infer<typeof OCRInputSchema>;

// ============ Moderation Schemas ============

export const ModerationInputSchema = z.object({
  model: z.string().default("mistral-moderation-latest").describe("Model"),
  inputs: z.array(z.string()).min(1).describe("Texts to moderate")
}).strict();

export type ModerationInput = z.infer<typeof ModerationInputSchema>;

export const ChatModerationInputSchema = z.object({
  model: z.string().default("mistral-moderation-latest").describe("Model"),
  messages: z.array(MessageSchema).min(1).describe("Messages to moderate")
}).strict();

export type ChatModerationInput = z.infer<typeof ChatModerationInputSchema>;

export const ClassificationInputSchema = z.object({
  model: z.string().describe("Classifier model"),
  inputs: z.array(z.string()).min(1).describe("Texts to classify")
}).strict();

export type ClassificationInput = z.infer<typeof ClassificationInputSchema>;


// ============ Audio Transcription Schemas ============

export const TranscriptionInputSchema = z.object({
  model: z.string().default("voxtral-mini-2507").describe("Model"),
  file_content: z.string().min(1).describe("Base64-encoded audio"),
  filename: z.string().min(1).describe("Audio filename"),
  language: z.string().optional().describe("Language code"),
  prompt: z.string().optional().describe("Transcription guidance")
}).strict();

export type TranscriptionInput = z.infer<typeof TranscriptionInputSchema>;

// ============ Agent Schemas ============

export const AgentsCompletionInputSchema = z.object({
  agent_id: z.string().min(1).describe("Agent ID"),
  messages: z.array(MessageSchema).min(1).describe("Messages"),
  temperature: z.number().min(0).max(1).optional().describe("Temperature"),
  max_tokens: z.number().int().positive().optional().describe("Max tokens")
}).strict();

export type AgentsCompletionInput = z.infer<typeof AgentsCompletionInputSchema>;

export const ListAgentsInputSchema = z.object({
  page: z.number().int().min(0).default(0).describe("Page"),
  page_size: z.number().int().min(1).max(100).default(100).describe("Per page")
}).strict();

export const GetAgentInputSchema = z.object({
  agent_id: z.string().min(1).describe("Agent ID")
}).strict();

export const CreateAgentInputSchema = z.object({
  name: z.string().min(1).describe("Agent name"),
  model: z.string().describe("Model"),
  instructions: z.string().optional().describe("Instructions"),
  description: z.string().optional().describe("Description"),
  tools: z.array(ToolSchema).optional().describe("Tools")
}).strict();

export type CreateAgentInput = z.infer<typeof CreateAgentInputSchema>;

export const UpdateAgentInputSchema = z.object({
  agent_id: z.string().min(1).describe("Agent ID"),
  name: z.string().optional().describe("New name"),
  instructions: z.string().optional().describe("New instructions"),
  description: z.string().optional().describe("New description")
}).strict();

export type UpdateAgentInput = z.infer<typeof UpdateAgentInputSchema>;

export const DeleteAgentInputSchema = z.object({
  agent_id: z.string().min(1).describe("Agent ID to delete")
}).strict();

// ============ Conversation Schemas ============

export const ListConversationsInputSchema = z.object({
  page: z.number().int().min(0).default(0).describe("Page"),
  page_size: z.number().int().min(1).max(100).default(100).describe("Per page")
}).strict();

export const GetConversationInputSchema = z.object({
  conversation_id: z.string().min(1).describe("Conversation ID")
}).strict();

export const CreateConversationInputSchema = z.object({
  agent_id: z.string().optional().describe("Agent ID"),
  model: z.string().optional().describe("Model"),
  messages: z.array(MessageSchema).min(1).describe("Initial messages")
}).strict();

export type CreateConversationInput = z.infer<typeof CreateConversationInputSchema>;

export const AppendConversationInputSchema = z.object({
  conversation_id: z.string().min(1).describe("Conversation ID"),
  messages: z.array(MessageSchema).min(1).describe("Messages to add")
}).strict();

export type AppendConversationInput = z.infer<typeof AppendConversationInputSchema>;

export const GetConversationHistoryInputSchema = z.object({
  conversation_id: z.string().min(1).describe("Conversation ID")
}).strict();

export const DeleteConversationInputSchema = z.object({
  conversation_id: z.string().min(1).describe("Conversation ID to delete")
}).strict();


// ============ Library Schemas ============

export const ListLibrariesInputSchema = z.object({}).strict();

export const GetLibraryInputSchema = z.object({
  library_id: z.string().min(1).describe("Library ID")
}).strict();

export const CreateLibraryInputSchema = z.object({
  name: z.string().min(1).describe("Library name"),
  description: z.string().optional().describe("Description")
}).strict();

export type CreateLibraryInput = z.infer<typeof CreateLibraryInputSchema>;

export const UpdateLibraryInputSchema = z.object({
  library_id: z.string().min(1).describe("Library ID"),
  name: z.string().optional().describe("New name"),
  description: z.string().optional().describe("New description")
}).strict();

export type UpdateLibraryInput = z.infer<typeof UpdateLibraryInputSchema>;

export const DeleteLibraryInputSchema = z.object({
  library_id: z.string().min(1).describe("Library ID to delete")
}).strict();
