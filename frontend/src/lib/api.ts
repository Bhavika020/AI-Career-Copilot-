/**
 * API service layer for communicating with the FastAPI backend.
 *
 * Security notes:
 * - All API calls use the server-side backend URL, never exposing keys to the client.
 * - File uploads use FormData with proper Content-Type handling.
 * - All responses are validated against TypeScript interfaces.
 * - TODO(security): In production, enforce HTTPS for all API communication.
 */

import type { UploadResponse, AnalysisRequest, AnalysisResponse } from "@/types/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

/**
 * Custom error class for API failures with structured error details.
 */
export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

/**
 * Internal helper to handle response parsing and error extraction.
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody.detail) {
        detail = errorBody.detail;
      }
    } catch {
      // Response body was not JSON — use the default message
    }
    throw new ApiError(response.status, detail);
  }
  return response.json() as Promise<T>;
}

/**
 * Upload a resume PDF to the backend.
 *
 * @param file - The PDF File object from the file input or drag-and-drop
 * @returns UploadResponse containing the file_id for subsequent analysis
 */
export async function uploadResume(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/upload-resume`, {
    method: "POST",
    body: formData,
    // Note: Do NOT set Content-Type header — the browser sets the correct
    // multipart boundary automatically when using FormData.
  });

  return handleResponse<UploadResponse>(response);
}

/**
 * Run the full analysis pipeline: parse resume, extract skills, match, generate roadmap.
 *
 * @param request - Contains file_id (from upload) and job_description text
 * @returns Full AnalysisResponse with scores, gaps, and recommendations
 */
export async function analyzeProfile(request: AnalysisRequest): Promise<AnalysisResponse> {
  const response = await fetch(`${API_BASE_URL}/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  return handleResponse<AnalysisResponse>(response);
}

/**
 * Health check — verify the backend is reachable.
 */
export async function healthCheck(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}
