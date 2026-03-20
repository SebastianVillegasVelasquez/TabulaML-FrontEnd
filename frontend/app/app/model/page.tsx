"use client"

import { useRouter } from "next/navigation"
import { StepHeader } from "@/components/app/step-header"
import { usePipelineStore } from "@/lib/store"
import { useStepGuard } from "@/hooks/use-step-guard"
import { AVAILABLE_MODELS } from "@/lib/mock-data"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { X, Brain, Check } from "lucide-react"

export default function ModelSelectionPage() {
  useStepGuard("model-selection")

  const router = useRouter()
  const dataset = usePipelineStore((s) => s.dataset)
  const preprocessing = usePipelineStore((s) => s.preprocessing)
  const models = usePipelineStore((s) => s.models)
  const addModel = usePipelineStore((s) => s.addModel)
  const removeModel = usePipelineStore((s) => s.removeModel)
  const completeStep = usePipelineStore((s) => s.completeStep)

  if (!dataset) return null

  // Detect task type from target column
  const targetCol = dataset.columnInfo.find(
    (c) => c.name === preprocessing.targetColumn
  )
  const taskType: "classification" | "regression" =
    targetCol?.dtype === "numeric" && targetCol.unique > 10
      ? "regression"
      : "classification"

  const availableModels =
    taskType === "classification"
      ? AVAILABLE_MODELS.classification
      : AVAILABLE_MODELS.regression

  const handleNext = () => {
    completeStep("model-selection")
    router.push("/app/training")
  }

  const handleBack = () => {
    router.push("/app/preprocessing")
  }

  const isModelSelected = (id: string) =>
    models.some((m) => m.algorithm === id)

  const toggleModel = (modelDef: (typeof availableModels)[number]) => {
    const existingIndex = models.findIndex(
      (m) => m.algorithm === modelDef.id
    )
    if (existingIndex >= 0) {
      removeModel(existingIndex)
    } else {
      const defaultHyperparams: Record<string, number | string | boolean> = {}
      for (const [key, config] of Object.entries(modelDef.hyperparameters)) {
        defaultHyperparams[key] = config.default
      }
      addModel({
        algorithm: modelDef.id,
        taskType,
        hyperparameters: defaultHyperparams,
      })
    }
  }

  return (
    <div className="flex flex-col">
      <StepHeader
        title="Model Selection"
        description={`Choose one or more ${taskType} algorithms to train and compare.`}
        onNext={handleNext}
        onBack={handleBack}
        nextDisabled={models.length === 0}
        nextLabel={`Train ${models.length} Model${models.length !== 1 ? "s" : ""}`}
      />

      <div className="px-8 py-8">
        {/* Task Type Badge */}
        <div className="mb-6 flex items-center gap-2">
          <Badge className="capitalize">{taskType}</Badge>
          <span className="text-xs text-muted-foreground">
            Predicting{" "}
            <span className="font-mono font-medium text-foreground">
              {preprocessing.targetColumn}
            </span>
          </span>
        </div>

        {/* Model Grid */}
        <div className="grid grid-cols-2 gap-4">
          {availableModels.map((model) => {
            const selected = isModelSelected(model.id)
            return (
              <button
                key={model.id}
                onClick={() => toggleModel(model)}
                className={cn(
                  "group relative flex flex-col items-start rounded-xl border-2 p-5 text-left transition-all duration-200",
                  selected
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/30 hover:shadow-sm"
                )}
              >
                {selected && (
                  <div className="absolute right-3 top-3 flex size-6 items-center justify-center rounded-full bg-primary">
                    <Check className="size-3.5 text-primary-foreground" />
                  </div>
                )}
                <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                  <Brain className="size-5 text-muted-foreground" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-card-foreground">
                  {model.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {model.description}
                </p>
                {Object.keys(model.hyperparameters).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {Object.entries(model.hyperparameters).map(
                      ([key, config]) => (
                        <Badge
                          key={key}
                          variant="outline"
                          className="text-[10px] font-mono"
                        >
                          {key}: {String(config.default)}
                        </Badge>
                      )
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* Selected summary */}
        {models.length > 0 && (
          <div className="mt-6 rounded-lg border border-border bg-card px-4 py-3">
            <p className="text-xs font-medium text-card-foreground mb-2">
              Selected Models ({models.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {models.map((m, i) => {
                const def = availableModels.find((a) => a.id === m.algorithm)
                return (
                  <Badge
                    key={i}
                    variant="secondary"
                    className="gap-1.5 pr-1.5"
                  >
                    {def?.name || m.algorithm}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        removeModel(i)
                      }}
                      className="ml-0.5 rounded-sm p-0.5 hover:bg-foreground/10 transition-colors"
                    >
                      <X className="size-3" />
                      <span className="sr-only">Remove</span>
                    </button>
                  </Badge>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
