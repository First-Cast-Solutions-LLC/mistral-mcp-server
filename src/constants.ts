// Mistral API Configuration
export const MISTRAL_API_BASE_URL = "https://api.mistral.ai";
export const DEFAULT_MODEL = "mistral-large-latest";
export const DEFAULT_EMBED_MODEL = "mistral-embed";
export const DEFAULT_OCR_MODEL = "mistral-ocr-latest";
export const DEFAULT_MODERATION_MODEL = "mistral-moderation-latest";
export const DEFAULT_CODESTRAL_MODEL = "codestral-latest";
export const DEFAULT_VOXTRAL_MODEL = "voxtral-mini-2507";

// Limits
export const CHARACTER_LIMIT = 100000;
export const DEFAULT_MAX_TOKENS = 4096;
export const DEFAULT_TEMPERATURE = 0.7;
export const DEFAULT_TOP_P = 1;

// Response format options
export enum ResponseFormat {
  JSON = "json",
  MARKDOWN = "markdown"
}

// Fine-tuning job statuses
export enum FineTuningStatus {
  QUEUED = "QUEUED",
  STARTED = "STARTED",
  VALIDATING = "VALIDATING",
  VALIDATED = "VALIDATED",
  RUNNING = "RUNNING",
  FAILED_VALIDATION = "FAILED_VALIDATION",
  FAILED = "FAILED",
  SUCCESS = "SUCCESS",
  CANCELLED = "CANCELLED",
  CANCELLATION_REQUESTED = "CANCELLATION_REQUESTED"
}

// Batch job statuses
export enum BatchJobStatus {
  QUEUED = "QUEUED",
  RUNNING = "RUNNING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
  TIMEOUT_EXCEEDED = "TIMEOUT_EXCEEDED",
  CANCELLATION_REQUESTED = "CANCELLATION_REQUESTED",
  CANCELLED = "CANCELLED"
}

// File purposes
export enum FilePurpose {
  FINE_TUNE = "fine-tune",
  BATCH = "batch",
  OCR = "ocr"
}
