import { apiRequest } from "./client"

interface ExportResponse {
  downloadUrl: string
  format: string
  sizeBytes: number
}

/**
 * Request a model export from the backend.
 * The backend serializes the trained model and returns a download URL.
 */
export async function exportModel(
  jobId: string,
  format: "pkl" | "onnx" | "pmml" = "pkl",
  signal?: AbortSignal
): Promise<ExportResponse> {
  return apiRequest<ExportResponse>(`/models/${jobId}/export`, {
    method: "POST",
    body: { format },
    signal,
  })
}

/**
 * Request a performance report for a completed training job.
 */
export async function getReport(
  jobId: string,
  signal?: AbortSignal
): Promise<ExportResponse> {
  return apiRequest<ExportResponse>(`/models/${jobId}/report`, { signal })
}

/**
 * Request an inference script for the trained model.
 */
export async function getInferenceScript(
  jobId: string,
  signal?: AbortSignal
): Promise<{ code: string }> {
  return apiRequest<{ code: string }>(`/models/${jobId}/inference-script`, {
    signal,
  })
}
