import { getMistralClient } from "../services/api-client.js";
import type { BatchJob } from "../types.js";
import type { CreateBatchJobInput } from "../schemas/index.js";

export async function listBatchJobs(page = 0, pageSize = 100, model?: string, status?: string[], createdByMe = false): Promise<string> {
  const client = getMistralClient();
  const params: Record<string, unknown> = { page, page_size: pageSize, created_by_me: createdByMe };
  if (model) params.model = model;
  if (status) params.status = status;
  const response = await client.get<{ data: BatchJob[] }>("/v1/batch/jobs", params);
  return formatBatchJobList(response.data);
}

export async function getBatchJob(jobId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.get<BatchJob>(`/v1/batch/jobs/${encodeURIComponent(jobId)}`);
  return formatBatchJobDetails(response);
}

export async function createBatchJob(params: CreateBatchJobInput): Promise<string> {
  const client = getMistralClient();
  const requestBody: Record<string, unknown> = {
    model: params.model, input_files: params.input_files, endpoint: params.endpoint, metadata: params.metadata
  };
  Object.keys(requestBody).forEach(k => { if (requestBody[k] === undefined) delete requestBody[k]; });
  const response = await client.post<BatchJob>("/v1/batch/jobs", requestBody);
  return formatBatchJobDetails(response, true);
}

export async function cancelBatchJob(jobId: string): Promise<string> {
  const client = getMistralClient();
  const response = await client.post<BatchJob>(`/v1/batch/jobs/${encodeURIComponent(jobId)}/cancel`);
  return `## Batch Job Cancellation Requested\n\n- **ID**: ${response.id}\n- **Status**: ${response.status}\n`;
}

function formatBatchJobList(jobs: BatchJob[]): string {
  let result = `## Batch Jobs\n\n**Total**: ${jobs.length}\n\n`;
  if (jobs.length === 0) return result + "*No batch jobs found.*\n";
  result += `| ID | Model | Status | Progress |\n|-----|-------|--------|----------|\n`;
  for (const j of jobs) {
    const progress = j.total_requests ? `${j.completed_requests || 0}/${j.total_requests}` : "-";
    result += `| ${j.id.slice(0, 12)}... | ${j.model} | ${j.status} | ${progress} |\n`;
  }
  return result;
}

function formatBatchJobDetails(job: BatchJob, isNew = false): string {
  let result = `## ${isNew ? "Batch Job Created" : "Batch Job Details"}\n\n`;
  result += `- **ID**: ${job.id}\n- **Model**: ${job.model}\n- **Endpoint**: ${job.endpoint}\n- **Status**: ${job.status}\n`;
  result += `- **Created**: ${new Date(job.created_at * 1000).toISOString()}\n`;
  if (job.total_requests) {
    result += `\n### Progress\n- Total: ${job.total_requests}\n- Completed: ${job.completed_requests || 0}\n`;
    result += `- Succeeded: ${job.succeeded_requests || 0}\n- Failed: ${job.failed_requests || 0}\n`;
  }
  if (job.output_file) result += `- **Output File**: ${job.output_file}\n`;
  return result;
}
