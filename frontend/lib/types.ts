// ── Pipeline Step Types ────────────────────────────────────────────────

export type PipelineStep =
  | "upload"
  | "inspection"
  | "preprocessing"
  | "model-selection"
  | "training"
  | "results"
  | "export"

export const PIPELINE_STEPS: {
  id: PipelineStep
  label: string
  description: string
  path: string
}[] = [
  { id: "upload", label: "Upload", description: "Import your dataset", path: "/app/upload" },
  { id: "inspection", label: "Inspection", description: "Analyze your data", path: "/app/inspection" },
  { id: "preprocessing", label: "Preprocessing", description: "Clean & transform", path: "/app/preprocessing" },
  { id: "model-selection", label: "Model", description: "Choose algorithms", path: "/app/model" },
  { id: "training", label: "Training", description: "Train your model", path: "/app/training" },
  { id: "results", label: "Results", description: "Evaluate performance", path: "/app/results" },
  { id: "export", label: "Export", description: "Download & deploy", path: "/app/export" },
]

// ── Dataset Types ─────────────────────────────────────────────────────

export interface ColumnInfo {
  name: string
  dtype: "numeric" | "categorical" | "datetime" | "text" | "boolean"
  nullCount: number
  nullPercent: number
  unique: number
  sample: string[]
  mean?: number
  std?: number
  min?: number
  max?: number
}

export interface DatasetMeta {
  fileName: string
  rows: number
  columns: number
  sizeKB: number
  columnInfo: ColumnInfo[]
}

// ── Preprocessing Types ───────────────────────────────────────────────

export interface PreprocessingConfig {
  handleNulls: "drop" | "mean" | "median" | "mode" | "none"
  scaling: "standard" | "minmax" | "robust" | "none"
  encoding: "onehot" | "label" | "ordinal" | "none"
  targetColumn: string
  featureColumns: string[]
  trainTestSplit: number
}

// ── Model Types ───────────────────────────────────────────────────────

export interface ModelConfig {
  algorithm: string
  taskType: "classification" | "regression"
  hyperparameters: Record<string, number | string | boolean>
}

export interface TrainingMetrics {
  accuracy?: number
  precision?: number
  recall?: number
  f1Score?: number
  rmse?: number
  mae?: number
  r2Score?: number
  trainingTime: number
  epochs?: number
}

export interface TrainingResult {
  modelName: string
  config: ModelConfig
  metrics: TrainingMetrics
  status: "pending" | "running" | "completed" | "failed"
  progress: number
  errorMessage?: string
}

// ── Training Job Types ─────────────────────────────────────────────────

export type TrainingJobStatus = "pending" | "running" | "completed" | "failed"

export interface TrainingJob {
  jobId: string
  status: TrainingJobStatus
  progress: number
  results: TrainingResult[]
  startedAt?: string
  completedAt?: string
}

// ── API Response Types ────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null
  error: string | null
  loading: boolean
}
