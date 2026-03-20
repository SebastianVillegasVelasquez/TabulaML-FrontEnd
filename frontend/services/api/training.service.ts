import { apiRequest } from "./client"
import type { ModelConfig, TrainingJob } from "@/lib/types"

interface StartTrainingRequest {
  datasetId: string
  models: ModelConfig[]
}

interface StartTrainingResponse {
  jobId: string
  status: "pending"
}

/**
 * Start a training job on the backend.
 * Returns a job ID that can be polled for progress.
 */
export async function startTraining(
  payload: StartTrainingRequest,
  signal?: AbortSignal
): Promise<StartTrainingResponse> {
  return apiRequest<StartTrainingResponse>("/training/start", {
    method: "POST",
    body: payload,
    signal,
  })
}

/**
 * Poll the status and progress of a training job.
 * Use this at intervals to update the UI with real-time progress.
 */
export async function getTrainingStatus(
  jobId: string,
  signal?: AbortSignal
): Promise<TrainingJob> {
  return apiRequest<TrainingJob>(`/training/${jobId}/status`, { signal })
}

/**
 * Cancel a running training job.
 */
export async function cancelTraining(
  jobId: string,
  signal?: AbortSignal
): Promise<void> {
  await apiRequest<void>(`/training/${jobId}/cancel`, {
    method: "POST",
    signal,
  })
}
