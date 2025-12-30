import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from "axios";
import FormData from "form-data";
import { MISTRAL_API_BASE_URL } from "../constants.js";
import type { MistralError } from "../types.js";

export class MistralApiClient {
  private client: AxiosInstance;
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.client = axios.create({
      baseURL: MISTRAL_API_BASE_URL,
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      timeout: 300000 // 5 minutes timeout for long operations
    });
  }

  async get<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
    try {
      const response = await this.client.get<T>(endpoint, { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async post<T>(endpoint: string, data?: Record<string, unknown>, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await this.client.post<T>(endpoint, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async delete<T>(endpoint: string): Promise<T> {
    try {
      const response = await this.client.delete<T>(endpoint);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async patch<T>(endpoint: string, data?: Record<string, unknown>): Promise<T> {
    try {
      const response = await this.client.patch<T>(endpoint, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async put<T>(endpoint: string, data?: Record<string, unknown>): Promise<T> {
    try {
      const response = await this.client.put<T>(endpoint, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async uploadFile<T>(endpoint: string, formData: FormData): Promise<T> {
    try {
      const response = await this.client.post<T>(endpoint, formData, {
        headers: {
          ...formData.getHeaders(),
          "Authorization": `Bearer ${this.apiKey}`
        }
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async downloadFile(endpoint: string): Promise<Buffer> {
    try {
      const response = await this.client.get(endpoint, { responseType: "arraybuffer" });
      return Buffer.from(response.data);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: unknown): Error {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error?: MistralError; message?: string; detail?: string }>;
      if (axiosError.response) {
        const status = axiosError.response.status;
        const data = axiosError.response.data;
        let message = `Mistral API Error (${status}): `;
        if (data?.error?.message) {
          message += data.error.message;
        } else if (data?.message) {
          message += data.message;
        } else if (data?.detail) {
          message += data.detail;
        } else {
          message += axiosError.message;
        }
        if (status === 401) message += " - Please check your API key is valid.";
        else if (status === 429) message += " - Rate limit exceeded. Please wait and try again.";
        else if (status === 400) message += " - Check the request parameters.";
        else if (status === 404) message += " - The requested resource was not found.";
        else if (status === 500) message += " - Mistral API internal error. Please try again later.";
        return new Error(message);
      } else if (axiosError.request) {
        return new Error(`Network error: Could not connect to Mistral API. ${axiosError.message}`);
      }
    }
    if (error instanceof Error) return error;
    return new Error(`Unknown error occurred: ${String(error)}`);
  }
}

let clientInstance: MistralApiClient | null = null;

export function getMistralClient(): MistralApiClient {
  if (!clientInstance) {
    const apiKey = process.env.MISTRAL_API_KEY;
    if (!apiKey) {
      throw new Error("MISTRAL_API_KEY environment variable is not set.");
    }
    clientInstance = new MistralApiClient(apiKey);
  }
  return clientInstance;
}

export function initializeMistralClient(apiKey: string): MistralApiClient {
  clientInstance = new MistralApiClient(apiKey);
  return clientInstance;
}
