// ============ Message Types ============
export interface SystemMessage {
  role: "system";
  content: string;
}

export interface UserMessage {
  role: "user";
  content: string | ContentPart[];
}

export interface AssistantMessage {
  role: "assistant";
  content: string | null;
  tool_calls?: ToolCall[];
  prefix?: boolean;
}

export interface ToolMessage {
  role: "tool";
  content: string;
  tool_call_id: string;
}

export type Message = SystemMessage | UserMessage | AssistantMessage | ToolMessage;

export interface ContentPart {
  type: "text" | "image_url";
  text?: string;
  image_url?: {
    url: string;
    detail?: "auto" | "low" | "high";
  };
}

// ============ Tool Types ============
export interface ToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

export interface Tool {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

// ============ Chat Completion Types ============
export interface ChatCompletionRequest {
  model: string;
  messages: Message[];
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  stream?: boolean;
  safe_prompt?: boolean;
  random_seed?: number;
  tools?: Tool[];
  tool_choice?: "auto" | "none" | "any" | "required" | ToolChoice;
  response_format?: ResponseFormat;
  frequency_penalty?: number;
  presence_penalty?: number;
  n?: number;
  stop?: string | string[];
}

export interface ToolChoice {
  type: "function";
  function: {
    name: string;
  };
}

export interface ResponseFormat {
  type: "text" | "json_object" | "json_schema";
  json_schema?: {
    name: string;
    schema: Record<string, unknown>;
    strict?: boolean;
  };
}

export interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: ChatCompletionChoice[];
  usage: UsageInfo;
}

export interface ChatCompletionChoice {
  index: number;
  message: AssistantMessage;
  finish_reason: "stop" | "length" | "tool_calls" | "error" | "model_length";
}

export interface UsageInfo {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  prompt_audio_seconds?: number;
}

// ============ Embedding Types ============
export interface EmbeddingRequest {
  model: string;
  input: string | string[];
  encoding_format?: "float";
}

export interface EmbeddingResponse {
  id: string;
  object: string;
  data: EmbeddingData[];
  model: string;
  usage: UsageInfo;
}

export interface EmbeddingData {
  object: string;
  embedding: number[];
  index: number;
}

// ============ FIM Types ============
export interface FIMRequest {
  model: string;
  prompt: string;
  suffix?: string;
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  min_tokens?: number;
  stream?: boolean;
  random_seed?: number;
  stop?: string | string[];
}

// ============ Model Types ============
export interface ModelCard {
  id: string;
  object: string;
  created: number;
  owned_by: string;
  name?: string;
  description?: string;
  max_context_length: number;
  aliases: string[];
  capabilities: ModelCapabilities;
  type?: "base" | "fine-tuned";
  archived?: boolean;
}

export interface ModelCapabilities {
  completion_chat: boolean;
  completion_fim: boolean;
  function_calling: boolean;
  fine_tuning: boolean;
  vision: boolean;
  classification: boolean;
}

export interface ModelList {
  object: string;
  data: ModelCard[];
}

// ============ File Types ============
export interface FileObject {
  id: string;
  object: string;
  bytes: number | null;
  created_at: number;
  filename: string;
  purpose: string;
  sample_type?: string;
  source?: string;
  num_lines?: number;
  mimetype?: string;
}

export interface FileList {
  data: FileObject[];
  object: string;
  total?: number;
}


// ============ Fine-Tuning Types ============
export interface FineTuningJob {
  id: string;
  object: string;
  model: string;
  status: string;
  created_at: number;
  modified_at?: number;
  fine_tuned_model?: string;
  training_files: string[];
  validation_files?: string[];
  hyperparameters: HyperParameters;
  trained_tokens?: number;
  integrations?: Integration[];
  suffix?: string;
}

export interface HyperParameters {
  training_steps?: number;
  learning_rate?: number;
  weight_decay?: number;
  warmup_fraction?: number;
  epochs?: number;
  fim_ratio?: number;
  seq_len?: number;
}

export interface Integration {
  type: "wandb";
  project: string;
  name?: string;
  run_name?: string;
  api_key?: string;
}

// ============ Batch Types ============
export interface BatchJob {
  id: string;
  object: string;
  input_files: string[];
  endpoint: string;
  model: string;
  output_file?: string;
  error_file?: string;
  status: string;
  created_at: number;
  completed_at?: number;
  total_requests?: number;
  completed_requests?: number;
  succeeded_requests?: number;
  failed_requests?: number;
  metadata?: Record<string, string>;
}

// ============ OCR Types ============
export interface OCRRequest {
  model: string;
  document: DocumentInput;
  id?: string;
  pages?: number[];
  include_image_base64?: boolean;
  image_limit?: number;
  image_min_size?: number;
}

export interface DocumentInput {
  type: "document_url" | "image_url" | "base64";
  document_url?: string;
  image_url?: string;
  data?: string;
}

export interface OCRResponse {
  pages: OCRPage[];
  model: string;
  usage: UsageInfo;
}

export interface OCRPage {
  index: number;
  markdown: string;
  images?: ImageInfo[];
  dimensions?: {
    dpi: number;
    height: number;
    width: number;
  };
}

export interface ImageInfo {
  id: string;
  top_left_x: number;
  top_left_y: number;
  bottom_right_x: number;
  bottom_right_y: number;
  image_base64?: string;
}


// ============ Classification/Moderation Types ============
export interface ClassificationRequest {
  model: string;
  inputs: string[];
}

export interface ClassificationResponse {
  id: string;
  model: string;
  results: ClassificationResult[];
}

export interface ClassificationResult {
  categories: Record<string, boolean>;
  category_scores: Record<string, number>;
}

// ============ Audio Transcription Types ============
export interface TranscriptionResponse {
  model: string;
  text: string;
  language?: string;
  segments?: TranscriptionSegment[];
  usage: UsageInfo;
}

export interface TranscriptionSegment {
  id: number;
  text: string;
  start: number;
  end: number;
}

// ============ Agent Types ============
export interface Agent {
  id: string;
  object: string;
  name: string;
  description?: string;
  model: string;
  instructions?: string;
  tools?: Tool[];
  created_at: number;
  updated_at?: number;
  version?: number;
  metadata?: Record<string, string>;
}

export interface AgentCreationRequest {
  name: string;
  model: string;
  description?: string;
  instructions?: string;
  tools?: Tool[];
  metadata?: Record<string, string>;
}

// ============ Conversation Types ============
export interface Conversation {
  id: string;
  object: string;
  agent_id?: string;
  model?: string;
  created_at: number;
  metadata?: Record<string, string>;
}

export interface ConversationRequest {
  agent_id?: string;
  model?: string;
  inputs: Message[];
  metadata?: Record<string, string>;
}

export interface ConversationResponse {
  conversation_id: string;
  outputs: Message[];
}

// ============ Library Types ============
export interface Library {
  id: string;
  object: string;
  name: string;
  description?: string;
  created_at: number;
  updated_at?: number;
}

export interface LibraryDocument {
  id: string;
  object: string;
  library_id: string;
  filename: string;
  status: string;
  created_at: number;
}

// ============ Error Types ============
export interface MistralError {
  message: string;
  type: string;
  code?: string;
  param?: string;
}
