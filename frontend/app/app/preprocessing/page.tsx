"use client"

import { useRouter } from "next/navigation"
import { StepHeader } from "@/components/app/step-header"
import { usePipelineStore } from "@/lib/store"
import { useStepGuard } from "@/hooks/use-step-guard"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export default function PreprocessingPage() {
  useStepGuard("preprocessing")

  const router = useRouter()
  const dataset = usePipelineStore((s) => s.dataset)
  const preprocessing = usePipelineStore((s) => s.preprocessing)
  const setPreprocessing = usePipelineStore((s) => s.setPreprocessing)
  const completeStep = usePipelineStore((s) => s.completeStep)

  if (!dataset) return null

  const handleNext = () => {
    // In a real app, this would send config to backend:
    // await applyPreprocessing(datasetId, preprocessing)
    completeStep("preprocessing")
    router.push("/app/model")
  }

  const handleBack = () => {
    router.push("/app/inspection")
  }

  const toggleFeature = (colName: string) => {
    const current = preprocessing.featureColumns
    if (current.includes(colName)) {
      setPreprocessing({
        featureColumns: current.filter((c) => c !== colName),
      })
    } else {
      setPreprocessing({ featureColumns: [...current, colName] })
    }
  }

  return (
    <div className="flex flex-col">
      <StepHeader
        title="Preprocessing"
        description="Configure data cleaning, transformation, and feature selection. Configuration is sent to the backend for processing."
        onNext={handleNext}
        onBack={handleBack}
        nextDisabled={
          !preprocessing.targetColumn ||
          preprocessing.featureColumns.length === 0
        }
      />

      <div className="px-8 py-8">
        <div className="grid grid-cols-2 gap-8">
          {/* Left: Configuration */}
          <div className="flex flex-col gap-6">
            {/* Target Column */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium text-foreground">
                Target Column
              </Label>
              <p className="text-xs text-muted-foreground">
                Select the column you want to predict.
              </p>
              <Select
                value={preprocessing.targetColumn}
                onValueChange={(v) => {
                  setPreprocessing({
                    targetColumn: v,
                    featureColumns: dataset.columnInfo
                      .filter((c) => c.name !== v)
                      .map((c) => c.name),
                  })
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select target..." />
                </SelectTrigger>
                <SelectContent>
                  {dataset.columnInfo.map((col) => (
                    <SelectItem key={col.name} value={col.name}>
                      <span className="font-mono text-xs">{col.name}</span>
                      <Badge variant="outline" className="ml-2 text-[10px]">
                        {col.dtype}
                      </Badge>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Handle Nulls */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium text-foreground">
                Handle Missing Values
              </Label>
              <Select
                value={preprocessing.handleNulls}
                onValueChange={(v) =>
                  setPreprocessing({
                    handleNulls: v as typeof preprocessing.handleNulls,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="drop">Drop rows with nulls</SelectItem>
                  <SelectItem value="mean">Fill with mean</SelectItem>
                  <SelectItem value="median">Fill with median</SelectItem>
                  <SelectItem value="mode">Fill with mode</SelectItem>
                  <SelectItem value="none">No handling</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Scaling */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium text-foreground">
                Feature Scaling
              </Label>
              <Select
                value={preprocessing.scaling}
                onValueChange={(v) =>
                  setPreprocessing({
                    scaling: v as typeof preprocessing.scaling,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">
                    Standard Scaler (Z-score)
                  </SelectItem>
                  <SelectItem value="minmax">Min-Max Scaler</SelectItem>
                  <SelectItem value="robust">Robust Scaler</SelectItem>
                  <SelectItem value="none">No scaling</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Encoding */}
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium text-foreground">
                Categorical Encoding
              </Label>
              <Select
                value={preprocessing.encoding}
                onValueChange={(v) =>
                  setPreprocessing({
                    encoding: v as typeof preprocessing.encoding,
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="onehot">One-Hot Encoding</SelectItem>
                  <SelectItem value="label">Label Encoding</SelectItem>
                  <SelectItem value="ordinal">Ordinal Encoding</SelectItem>
                  <SelectItem value="none">No encoding</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Train/Test Split */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-foreground">
                  Train / Test Split
                </Label>
                <span className="text-xs font-medium tabular-nums text-primary">
                  {preprocessing.trainTestSplit}% /{" "}
                  {100 - preprocessing.trainTestSplit}%
                </span>
              </div>
              <Slider
                value={[preprocessing.trainTestSplit]}
                onValueChange={([v]) =>
                  setPreprocessing({ trainTestSplit: v })
                }
                min={50}
                max={95}
                step={5}
              />
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>50%</span>
                <span>95%</span>
              </div>
            </div>
          </div>

          {/* Right: Feature Selection */}
          <div className="flex flex-col gap-3">
            <div>
              <Label className="text-sm font-medium text-foreground">
                Feature Columns
              </Label>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Select which columns to use as features.{" "}
                {preprocessing.featureColumns.length} of{" "}
                {dataset.columnInfo.length - 1} selected.
              </p>
            </div>

            <div className="flex flex-col gap-1 rounded-lg border border-border bg-card overflow-hidden">
              {dataset.columnInfo
                .filter((c) => c.name !== preprocessing.targetColumn)
                .map((col) => {
                  const isSelected = preprocessing.featureColumns.includes(
                    col.name
                  )
                  return (
                    <label
                      key={col.name}
                      className={cn(
                        "flex cursor-pointer items-center justify-between px-4 py-3 transition-colors hover:bg-muted/50",
                        isSelected && "bg-primary/5"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleFeature(col.name)}
                        />
                        <div>
                          <span className="text-sm font-mono font-medium text-card-foreground">
                            {col.name}
                          </span>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge
                              variant="outline"
                              className="text-[10px] capitalize"
                            >
                              {col.dtype}
                            </Badge>
                            {col.nullCount > 0 && (
                              <span className="text-[10px] text-muted-foreground">
                                {col.nullCount} nulls
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {col.unique} unique
                      </span>
                    </label>
                  )
                })}
            </div>

            {preprocessing.targetColumn && (
              <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
                <p className="text-xs font-medium text-primary">
                  Target: {preprocessing.targetColumn}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {dataset.columnInfo.find(
                    (c) => c.name === preprocessing.targetColumn
                  )?.dtype === "numeric"
                    ? "Regression task detected"
                    : "Classification task detected"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
