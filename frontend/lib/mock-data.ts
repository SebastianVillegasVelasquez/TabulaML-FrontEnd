import type {
  DatasetMeta,
  ColumnInfo,
  TrainingResult,
} from "./pipeline-store"

export const MOCK_COLUMNS: ColumnInfo[] = [
  {
    name: "age",
    dtype: "numeric",
    nullCount: 12,
    nullPercent: 1.5,
    unique: 74,
    sample: ["25", "34", "45", "67", "29"],
    mean: 38.6,
    std: 13.2,
    min: 18,
    max: 85,
  },
  {
    name: "income",
    dtype: "numeric",
    nullCount: 23,
    nullPercent: 2.88,
    unique: 512,
    sample: ["45000", "72000", "31000", "120000", "55000"],
    mean: 61240,
    std: 28100,
    min: 15000,
    max: 250000,
  },
  {
    name: "education",
    dtype: "categorical",
    nullCount: 5,
    nullPercent: 0.63,
    unique: 5,
    sample: ["High School", "Bachelor", "Master", "PhD", "Associate"],
  },
  {
    name: "city",
    dtype: "categorical",
    nullCount: 0,
    nullPercent: 0,
    unique: 48,
    sample: ["New York", "San Francisco", "Chicago", "Austin", "Seattle"],
  },
  {
    name: "signup_date",
    dtype: "datetime",
    nullCount: 0,
    nullPercent: 0,
    unique: 645,
    sample: [
      "2023-01-15",
      "2023-03-22",
      "2023-06-11",
      "2023-09-04",
      "2024-01-02",
    ],
  },
  {
    name: "is_active",
    dtype: "boolean",
    nullCount: 0,
    nullPercent: 0,
    unique: 2,
    sample: ["true", "false", "true", "true", "false"],
  },
  {
    name: "purchase_amount",
    dtype: "numeric",
    nullCount: 45,
    nullPercent: 5.63,
    unique: 380,
    sample: ["120.50", "89.99", "340.00", "15.75", "210.30"],
    mean: 156.4,
    std: 95.2,
    min: 0,
    max: 999.99,
  },
  {
    name: "churn",
    dtype: "boolean",
    nullCount: 0,
    nullPercent: 0,
    unique: 2,
    sample: ["0", "1", "0", "0", "1"],
  },
]

export const MOCK_DATASET: DatasetMeta = {
  fileName: "customer_data.csv",
  rows: 800,
  columns: 8,
  sizeKB: 342,
  columnInfo: MOCK_COLUMNS,
}

export const AVAILABLE_MODELS = {
  classification: [
    {
      id: "logistic-regression",
      name: "Logistic Regression",
      description: "Simple, interpretable linear classifier",
      hyperparameters: {
        C: { type: "number" as const, default: 1.0, min: 0.01, max: 100, label: "Regularization (C)" },
        max_iter: { type: "number" as const, default: 100, min: 10, max: 1000, label: "Max Iterations" },
      },
    },
    {
      id: "random-forest",
      name: "Random Forest",
      description: "Ensemble of decision trees, handles non-linearity",
      hyperparameters: {
        n_estimators: { type: "number" as const, default: 100, min: 10, max: 500, label: "Number of Trees" },
        max_depth: { type: "number" as const, default: 10, min: 2, max: 50, label: "Max Depth" },
      },
    },
    {
      id: "xgboost",
      name: "XGBoost",
      description: "High-performance gradient boosting",
      hyperparameters: {
        n_estimators: { type: "number" as const, default: 100, min: 10, max: 500, label: "Number of Trees" },
        learning_rate: { type: "number" as const, default: 0.1, min: 0.001, max: 1, label: "Learning Rate" },
        max_depth: { type: "number" as const, default: 6, min: 2, max: 20, label: "Max Depth" },
      },
    },
    {
      id: "svm",
      name: "Support Vector Machine",
      description: "Effective in high-dimensional spaces",
      hyperparameters: {
        C: { type: "number" as const, default: 1.0, min: 0.01, max: 100, label: "Regularization (C)" },
        kernel: { type: "string" as const, default: "rbf", options: ["linear", "rbf", "poly"], label: "Kernel" },
      },
    },
  ],
  regression: [
    {
      id: "linear-regression",
      name: "Linear Regression",
      description: "Simple linear approach for continuous targets",
      hyperparameters: {},
    },
    {
      id: "random-forest-reg",
      name: "Random Forest Regressor",
      description: "Ensemble method for regression tasks",
      hyperparameters: {
        n_estimators: { type: "number" as const, default: 100, min: 10, max: 500, label: "Number of Trees" },
        max_depth: { type: "number" as const, default: 10, min: 2, max: 50, label: "Max Depth" },
      },
    },
    {
      id: "xgboost-reg",
      name: "XGBoost Regressor",
      description: "Gradient boosting for regression",
      hyperparameters: {
        n_estimators: { type: "number" as const, default: 100, min: 10, max: 500, label: "Number of Trees" },
        learning_rate: { type: "number" as const, default: 0.1, min: 0.001, max: 1, label: "Learning Rate" },
      },
    },
  ],
}

export function generateMockResults(
  models: { algorithm: string; taskType: "classification" | "regression" }[]
): TrainingResult[] {
  return models.map((m) => {
    const isClassification = m.taskType === "classification"
    const acc = 0.75 + Math.random() * 0.2
    return {
      modelName: m.algorithm,
      config: { ...m, hyperparameters: {} },
      metrics: isClassification
        ? {
            accuracy: acc,
            precision: acc - 0.02 + Math.random() * 0.04,
            recall: acc - 0.05 + Math.random() * 0.06,
            f1Score: acc - 0.03 + Math.random() * 0.05,
            trainingTime: 1 + Math.random() * 15,
          }
        : {
            rmse: 5 + Math.random() * 20,
            mae: 3 + Math.random() * 15,
            r2Score: 0.6 + Math.random() * 0.35,
            trainingTime: 1 + Math.random() * 15,
          },
      status: "completed" as const,
      progress: 100,
    }
  })
}
