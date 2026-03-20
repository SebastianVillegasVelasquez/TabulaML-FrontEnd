import { create } from "zustand"
import type {
  PipelineStep,
  DatasetMeta,
  PreprocessingConfig,
  ModelConfig,
  TrainingResult,
  TrainingJobStatus,
} from "./types"

// ── State Shape ────────────────────────────────────────────────────────

interface PipelineState {
  // Pipeline navigation
  currentStep: PipelineStep
  completedSteps: PipelineStep[]

  // Data
  datasetId: string | null
  dataset: DatasetMeta | null

  // Configuration
  preprocessing: PreprocessingConfig

  // Models
  models: ModelConfig[]

  // Training
  trainingJobId: string | null
  trainingStatus: TrainingJobStatus
  trainingProgress: number
  results: TrainingResult[]
  selectedResultIndex: number

  // Actions - Navigation
  setStep: (step: PipelineStep) => void
  completeStep: (step: PipelineStep) => void
  canNavigateTo: (step: PipelineStep) => boolean

  // Actions - Dataset
  setDataset: (dataset: DatasetMeta, datasetId?: string) => void
  clearDataset: () => void

  // Actions - Preprocessing
  setPreprocessing: (config: Partial<PreprocessingConfig>) => void

  // Actions - Models
  addModel: (model: ModelConfig) => void
  removeModel: (index: number) => void

  // Actions - Training
  setTrainingJob: (jobId: string) => void
  setTrainingStatus: (status: TrainingJobStatus) => void
  setTrainingProgress: (progress: number) => void
  setResults: (results: TrainingResult[]) => void
  updateResult: (index: number, partial: Partial<TrainingResult>) => void
  setSelectedResult: (index: number) => void

  // Actions - Reset
  resetPipeline: () => void
}

// ── Step ordering for navigation guards ────────────────────────────────

const STEP_ORDER: PipelineStep[] = [
  "upload",
  "inspection",
  "preprocessing",
  "model-selection",
  "training",
  "results",
  "export",
]

// ── Default preprocessing config ───────────────────────────────────────

const defaultPreprocessing: PreprocessingConfig = {
  handleNulls: "mean",
  scaling: "standard",
  encoding: "onehot",
  targetColumn: "",
  featureColumns: [],
  trainTestSplit: 80,
}

// ── Store ──────────────────────────────────────────────────────────────

export const usePipelineStore = create<PipelineState>((set, get) => ({
  // Initial state
  currentStep: "upload",
  completedSteps: [],
  datasetId: null,
  dataset: null,
  preprocessing: { ...defaultPreprocessing },
  models: [],
  trainingJobId: null,
  trainingStatus: "pending",
  trainingProgress: 0,
  results: [],
  selectedResultIndex: 0,

  // Navigation
  setStep: (step) => set({ currentStep: step }),

  completeStep: (step) => {
    const { completedSteps } = get()
    if (!completedSteps.includes(step)) {
      set({ completedSteps: [...completedSteps, step] })
    }
  },

  canNavigateTo: (step) => {
    const { completedSteps, currentStep } = get()
    const targetIndex = STEP_ORDER.indexOf(step)
    const currentIndex = STEP_ORDER.indexOf(currentStep)
    return targetIndex <= currentIndex || completedSteps.includes(step)
  },

  // Dataset
  setDataset: (dataset, datasetId) =>
    set({
      dataset,
      datasetId: datasetId ?? null,
    }),

  clearDataset: () =>
    set({
      dataset: null,
      datasetId: null,
      completedSteps: [],
      currentStep: "upload",
    }),

  // Preprocessing
  setPreprocessing: (config) =>
    set((state) => ({
      preprocessing: { ...state.preprocessing, ...config },
    })),

  // Models
  addModel: (model) =>
    set((state) => ({
      models: [...state.models, model],
    })),

  removeModel: (index) =>
    set((state) => ({
      models: state.models.filter((_, i) => i !== index),
    })),

  // Training
  setTrainingJob: (jobId) =>
    set({ trainingJobId: jobId, trainingStatus: "pending", trainingProgress: 0 }),

  setTrainingStatus: (status) => set({ trainingStatus: status }),

  setTrainingProgress: (progress) => set({ trainingProgress: progress }),

  setResults: (results) => set({ results }),

  updateResult: (index, partial) =>
    set((state) => {
      const results = [...state.results]
      results[index] = { ...results[index], ...partial }
      return { results }
    }),

  setSelectedResult: (index) => set({ selectedResultIndex: index }),

  // Reset
  resetPipeline: () =>
    set({
      currentStep: "upload",
      completedSteps: [],
      datasetId: null,
      dataset: null,
      preprocessing: { ...defaultPreprocessing },
      models: [],
      trainingJobId: null,
      trainingStatus: "pending",
      trainingProgress: 0,
      results: [],
      selectedResultIndex: 0,
    }),
}))
