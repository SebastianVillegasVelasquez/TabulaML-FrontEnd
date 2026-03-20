"use client"

import { useState } from "react"
import { StepHeader } from "@/components/app/step-header"
import { usePipelineStore } from "@/lib/store"
import { useStepGuard } from "@/hooks/use-step-guard"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Download,
  FileJson,
  FileText,
  Code2,
  Trophy,
  Check,
  Copy,
} from "lucide-react"

export default function ExportPage() {
  useStepGuard("export")

  const results = usePipelineStore((s) => s.results)
  const selectedResultIndex = usePipelineStore((s) => s.selectedResultIndex)
  const preprocessing = usePipelineStore((s) => s.preprocessing)
  const completeStep = usePipelineStore((s) => s.completeStep)

  const [copied, setCopied] = useState(false)

  if (results.length === 0) return null

  const best = results[selectedResultIndex] || results[0]
  const isClassification = best.metrics.accuracy !== undefined

  const codeSnippet = `# NeuralForge Export - ${best.modelName}
# Task: ${best.config.taskType}
# Target: ${preprocessing.targetColumn}

from sklearn.model_selection import train_test_split
from sklearn.metrics import ${
    isClassification
      ? "accuracy_score, classification_report"
      : "mean_squared_error, r2_score"
  }
import joblib

# Load your trained model
model = joblib.load("${best.modelName}_model.pkl")

# Make predictions
predictions = model.predict(X_test)`

  const handleCopy = () => {
    navigator.clipboard.writeText(codeSnippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleBack = () => {
    // Navigate back using window since we don't need next step
    window.history.back()
  }

  const exportOptions = [
    {
      id: "model",
      icon: FileJson,
      title: "Trained Model (.pkl)",
      description: "Serialized model file ready for deployment",
    },
    {
      id: "report",
      icon: FileText,
      title: "Performance Report (.pdf)",
      description: "Detailed metrics, charts, and analysis report",
    },
    {
      id: "notebook",
      icon: Code2,
      title: "Jupyter Notebook (.ipynb)",
      description: "Reproducible notebook with all pipeline steps",
    },
    {
      id: "code",
      icon: Download,
      title: "Python Script (.py)",
      description: "Clean inference script for production use",
    },
  ]

  return (
    <div className="flex flex-col">
      <StepHeader
        title="Export"
        description="Download your trained model, reports, and inference code from the backend."
        onBack={handleBack}
      />

      <div className="mx-auto w-full max-w-3xl px-8 py-10">
        {/* Selected model summary */}
        <div className="mb-8 rounded-xl border border-primary/20 bg-primary/5 p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Trophy className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground capitalize">
                {best.modelName.replace(/-/g, " ")}
              </p>
              <p className="text-xs text-muted-foreground">
                {best.config.taskType} model trained on{" "}
                {preprocessing.targetColumn}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {isClassification ? (
              <>
                <Stat
                  label="Accuracy"
                  value={`${((best.metrics.accuracy || 0) * 100).toFixed(1)}%`}
                />
                <Stat
                  label="Precision"
                  value={`${((best.metrics.precision || 0) * 100).toFixed(1)}%`}
                />
                <Stat
                  label="Recall"
                  value={`${((best.metrics.recall || 0) * 100).toFixed(1)}%`}
                />
                <Stat
                  label="F1 Score"
                  value={`${((best.metrics.f1Score || 0) * 100).toFixed(1)}%`}
                />
              </>
            ) : (
              <>
                <Stat
                  label="RMSE"
                  value={(best.metrics.rmse || 0).toFixed(2)}
                />
                <Stat
                  label="MAE"
                  value={(best.metrics.mae || 0).toFixed(2)}
                />
                <Stat
                  label="R2 Score"
                  value={(best.metrics.r2Score || 0).toFixed(3)}
                />
                <Stat
                  label="Train Time"
                  value={`${best.metrics.trainingTime.toFixed(1)}s`}
                />
              </>
            )}
          </div>
        </div>

        {/* Export options */}
        <h2 className="text-sm font-semibold text-foreground mb-4">
          Download Options
        </h2>
        <div className="grid grid-cols-2 gap-4 mb-8">
          {exportOptions.map((opt) => (
            <button
              key={opt.id}
              className="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 text-left transition-all hover:border-primary/30 hover:shadow-sm"
              onClick={() => {
                // In a real app:
                // const { downloadUrl } = await exportModel(trainingJobId, format)
                // window.open(downloadUrl)
              }}
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted group-hover:bg-primary/10 transition-colors">
                <opt.icon className="size-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <div>
                <p className="text-sm font-medium text-card-foreground">
                  {opt.title}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                  {opt.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Code snippet */}
        <h2 className="text-sm font-semibold text-foreground mb-4">
          Quick Start Code
        </h2>
        <div className="rounded-xl border border-border bg-sidebar overflow-hidden">
          <div className="flex items-center justify-between border-b border-sidebar-border px-4 py-2">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="text-[10px] font-mono text-sidebar-foreground border-sidebar-border"
              >
                Python
              </Badge>
              <span className="text-xs text-sidebar-foreground/60">
                inference.py
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-7 text-xs text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
            >
              {copied ? (
                <>
                  <Check className="mr-1 size-3" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="mr-1 size-3" />
                  Copy
                </>
              )}
            </Button>
          </div>
          <pre className="overflow-x-auto p-4 text-xs font-mono leading-relaxed text-sidebar-foreground/90">
            <code>{codeSnippet}</code>
          </pre>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-card px-3 py-2 text-center border border-border">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums text-card-foreground">
        {value}
      </p>
    </div>
  )
}
