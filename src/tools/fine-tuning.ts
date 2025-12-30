import { getMistralClient } from "../services/api-client.js";
import type { FineTuningJob } from "../types.js";
import type { CreateFineTuningJobInput } from "../schemas/index.js";

export async function listFineTuningJobs(page = 0, pageSize = 100, model?: string, status?: string, createdByMe = false): Promise<string> {
  const client = getMistralClient();
  const params: Record<string, unknown> = { page, page_size: pageSize, created_by_me: createdByMe };
  if (model) params.model = model;
  if (status) params.status = status;
  const response = await client.get<{ data: FineTuningJob[] }>("/v1/fine_tuning/jobs", params);
  return formatJobList(response.data);
}

export async function getFineTuningJob(jobId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.get<FineTuningJob>(`/v1/fine_tuning/jobs/${encodeURIComponent(jobId)}`);
  return formatJobDetails(response);
}

export async function createFineTuningJob(params: CreateFineTuningJobInput): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = {
    model: params.model, training_files: params.training_files,
    validation_files: params.validation_files, hyperparameters: params.hyperparameters,
    suffix: params.suffix, integrations: params.integrations, auto_start: params.auto_start
  };
  Object.keys(requestBody).forEach(k => { if (requestBody[k] === undefined) delete requestBody[k]; });
  if (params.dry_run) {
    const response = await client.post<{ expected_duration_seconds: number }>("/v1/fine_tuning/jobs", { ...requestBody, dry_run: true });
    return `## Dry Run Result\n\n**Expected Duration**: ${Math.round(response.expected_duration_seconds / 60)} minutes\n`;
  }
  const response = await client.post<FineTuningJob>("/v1/fine_tuning/jobs", requestBody);
  return formatJobDetails(response, true);
}

export async function cancelFineTuningJob(jobId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.post<FineTuningJob>(`/v1/fine_tuning/jobs/${encodeURIComponent(jobId)}/cancel`);
  return `## Job Cancellation Requested\n\n- **ID**: ${response.id}\n- **Status**: ${response.status}\n`;
}

export async function startFineTuningJob(jobId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.post<FineTuningJob>(`/v1/fine_tuning/jobs/${encodeURIComponent(jobId)}/start`);
  return formatJobDetails(response);
}

function formatJobList(jobs: FineTuningJob[]): string {
  let result = `## Fine-Tuning Jobs\n\n**Total**: ${jobs.length}\n\n`;
  if (jobs.length === 0) return result + "*No jobs found.*\n";
  result += `| ID | Model | Status | Created |\n|-----|-------|--------|----------|\n`;
  for (const j of jobs) {
    result += `| ${j.id.slice(0, 12)}... | ${j.model} | ${j.status} | ${new Date(j.created_at * 1000).toLocaleDateString()} |\n`;
  }
  return result;
}

function formatJobDetails(job: FineTuningJob, isNew = false): string {
  let result = `## ${isNew ? "Job Created" : "Job Details"}\n\n`;
  result += `- **ID**: ${job.id}\n- **Model**: ${job.model}\n- **Status**: ${job.status}\n`;
  result += `- **Created**: ${new Date(job.created_at * 1000).toISOString()}\n`;
  if (job.fine_tuned_model) result += `- **Fine-Tuned Model**: ${job.fine_tuned_model}\n`;
  if (job.trained_tokens) result += `- **Trained Tokens**: ${job.trained_tokens.toLocaleString()}\n`;
  return result;
}
