import { apiRequest } from "./client"
import type { PreprocessingConfig } from "@/lib/types"

interface PreprocessingResponse {
  success: boolean
  message: string
  transformedRows: number
  transformedColumns: number
}

/**
 * Send preprocessing configuration to the backend.
 * The backend applies cleaning, scaling, encoding, and splitting.
 */
export async function applyPreprocessing(
  datasetId: string,
  config: PreprocessingConfig,
  signal?: AbortSignal
): Promise<PreprocessingResponse> {
  return apiRequest<PreprocessingResponse>(
    `/datasets/${datasetId}/preprocess`,
    {
      method: "POST",
      body: config,
      signal,
    }
  )
}

/**
 * Retrieve the current preprocessing config for a dataset (if already applied).
 */
export async function getPreprocessingConfig(
  datasetId: string,
  signal?: AbortSignal
): Promise<PreprocessingConfig | null> {
  return apiRequest<PreprocessingConfig | null>(
    `/datasets/${datasetId}/preprocess`,
    { signal }
  )
}
