"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { StepHeader } from "@/components/app/step-header"
import { usePipelineStore } from "@/lib/store"
import { useStepGuard } from "@/hooks/use-step-guard"
import { generateMockResults } from "@/lib/mock-data"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Loader2, Check } from "lucide-react"

export default function TrainingPage() {
  useStepGuard("training")

  const router = useRouter()
  const models = usePipelineStore((s) => s.models)
  const results = usePipelineStore((s) => s.results)
  const setResults = usePipelineStore((s) => s.setResults)
  const updateResult = usePipelineStore((s) => s.updateResult)
  const completeStep = usePipelineStore((s) => s.completeStep)
  const setTrainingStatus = usePipelineStore((s) => s.setTrainingStatus)
  const setTrainingProgress = usePipelineStore((s) => s.setTrainingProgress)

  const [isTraining, setIsTraining] = useState(false)
  const [allDone, setAllDone] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const startTraining = () => {
    setIsTraining(true)
    setAllDone(false)
    setTrainingStatus("running")

    // In a real app, this would call:
    // const { jobId } = await startTraining({ datasetId, models })
    // setTrainingJob(jobId)
    // Then the useTrainingPoll hook would handle status updates.

    // Simulate training progress for demo:
    const initial = models.map((m) => ({
      modelName: m.algorithm,
      config: m,
      metrics: { trainingTime: 0 },
      status: "running" as const,
      progress: 0,
    }))
    setResults(initial)

    let tick = 0
    intervalRef.current = setInterval(() => {
      tick++
      const totalTicks = 40

      models.forEach((_, i) => {
        const speed = 0.8 + Math.random() * 0.4
        const progress = Math.min(100, (tick / totalTicks) * 100 * speed)
        updateResult(i, { progress: Math.round(progress) })

        if (progress >= 100) {
          const mockResults = generateMockResults(models)
          updateResult(i, {
            status: "completed",
            progress: 100,
            metrics: mockResults[i].metrics,
          })
        }
      })

      setTrainingProgress(Math.min(100, Math.round((tick / totalTicks) * 100)))

      if (tick >= totalTicks + 5) {
        if (intervalRef.current) clearInterval(intervalRef.current)
        setIsTraining(false)
        setAllDone(true)
        setTrainingStatus("completed")
      }
    }, 100)
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const handleNext = () => {
    completeStep("training")
    router.push("/app/results")
  }

  const handleBack = () => {
    router.push("/app/model")
  }

  const hasResults =
    results.length > 0 && results.every((r) => r.status === "completed")

  return (
    <div className="flex flex-col">
      <StepHeader
        title="Training"
        description="Train your selected models and monitor progress in real time."
        onNext={handleNext}
        onBack={handleBack}
        nextDisabled={!hasResults}
        nextLabel="View Results"
      />

      <div className="mx-auto w-full max-w-2xl px-8 py-10">
        {/* Start button */}
        {!isTraining && !allDone && (
          <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed border-border py-16">
            <div className="flex size-14 items-center justify-center rounded-xl bg-primary/10">
              <Loader2 className="size-6 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">
                Ready to train {models.length} model
                {models.length !== 1 ? "s" : ""}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Training will be executed on the backend server. You can
                monitor progress here in real time.
              </p>
            </div>
            <Button onClick={startTraining} className="mt-2">
              Start Training
            </Button>
          </div>
        )}

        {/* Training progress */}
        {(isTraining || allDone) && (
          <div className="flex flex-col gap-4">
            {results.map((result, i) => (
              <div
                key={i}
                className={cn(
                  "rounded-xl border bg-card p-5 transition-all",
                  result.status === "completed"
                    ? "border-success/30"
                    : "border-border"
                )}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold capitalize text-card-foreground">
                      {result.modelName.replace(/-/g, " ")}
                    </span>
                    {result.status === "completed" ? (
                      <Badge className="bg-success text-success-foreground text-[10px]">
                        <Check className="mr-0.5 size-3" />
                        Complete
                      </Badge>
                    ) : result.status === "running" ? (
                      <Badge variant="secondary" className="text-[10px]">
                        <Loader2 className="mr-0.5 size-3 animate-spin" />
                        Training
                      </Badge>
                    ) : result.status === "failed" ? (
                      <Badge variant="destructive" className="text-[10px]">
                        Failed
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px]">
                        Pending
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {result.progress}%
                  </span>
                </div>

                <Progress value={result.progress} className="h-2" />

                {result.status === "completed" && result.metrics && (
                  <div className="mt-4 grid grid-cols-4 gap-3">
                    {result.metrics.accuracy !== undefined && (
                      <MetricBadge
                        label="Accuracy"
                        value={`${(result.metrics.accuracy * 100).toFixed(1)}%`}
                      />
                    )}
                    {result.metrics.precision !== undefined && (
                      <MetricBadge
                        label="Precision"
                        value={`${(result.metrics.precision * 100).toFixed(1)}%`}
                      />
                    )}
                    {result.metrics.recall !== undefined && (
                      <MetricBadge
                        label="Recall"
                        value={`${(result.metrics.recall * 100).toFixed(1)}%`}
                      />
                    )}
                    {result.metrics.f1Score !== undefined && (
                      <MetricBadge
                        label="F1 Score"
                        value={`${(result.metrics.f1Score * 100).toFixed(1)}%`}
                      />
                    )}
                    {result.metrics.rmse !== undefined && (
                      <MetricBadge
                        label="RMSE"
                        value={result.metrics.rmse.toFixed(2)}
                      />
                    )}
                    {result.metrics.r2Score !== undefined && (
                      <MetricBadge
                        label="R2 Score"
                        value={result.metrics.r2Score.toFixed(3)}
                      />
                    )}
                  </div>
                )}
              </div>
            ))}

            {allDone && (
              <div className="mt-2 rounded-lg border border-success/20 bg-success/5 p-4 text-center">
                <p className="text-sm font-medium text-success">
                  All models trained successfully
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Click &quot;View Results&quot; to compare model performance.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function MetricBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/60 px-3 py-2 text-center">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums text-foreground">
        {value}
      </p>
    </div>
  )
}
