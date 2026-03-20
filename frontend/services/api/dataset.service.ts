import { apiUpload, apiRequest } from "./client"
import type { DatasetMeta } from "@/lib/types"

interface UploadResponse {
  datasetId: string
  metadata: DatasetMeta
}

interface InspectionResponse {
  metadata: DatasetMeta
  qualityScore: number
  warnings: string[]
}

/**
 * Upload a CSV file to the backend.
 * Returns the dataset ID and parsed metadata.
 */
export async function uploadDataset(
  file: File,
  signal?: AbortSignal
): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append("file", file)

  return apiUpload<UploadResponse>("/datasets/upload", formData, signal)
}

/**
 * Retrieve metadata / inspection results for an already-uploaded dataset.
 */
export async function getDatasetInspection(
  datasetId: string,
  signal?: AbortSignal
): Promise<InspectionResponse> {
  return apiRequest<InspectionResponse>(`/datasets/${datasetId}/inspect`, {
    signal,
  })
}

/**
 * Delete a previously uploaded dataset.
 */
export async function deleteDataset(datasetId: string): Promise<void> {
  await apiRequest<void>(`/datasets/${datasetId}`, { method: "DELETE" })
}
