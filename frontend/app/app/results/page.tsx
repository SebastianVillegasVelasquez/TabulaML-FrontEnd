"use client"

import { useRouter } from "next/navigation"
import { StepHeader } from "@/components/app/step-header"
import { usePipelineStore } from "@/lib/store"
import { useStepGuard } from "@/hooks/use-step-guard"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Trophy, TrendingUp } from "lucide-react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts"

export default function ResultsPage() {
  useStepGuard("results")

  const router = useRouter()
  const results = usePipelineStore((s) => s.results)
  const selectedResultIndex = usePipelineStore((s) => s.selectedResultIndex)
  const setSelectedResult = usePipelineStore((s) => s.setSelectedResult)
  const completeStep = usePipelineStore((s) => s.completeStep)

  if (results.length === 0) return null

  const handleNext = () => {
    completeStep("results")
    router.push("/app/export")
  }

  const handleBack = () => {
    router.push("/app/training")
  }

  const isClassification = results[0].metrics.accuracy !== undefined

  // Find best model
  const bestIndex = isClassification
    ? results.reduce(
        (best, r, i) =>
          (r.metrics.accuracy || 0) > (results[best].metrics.accuracy || 0)
            ? i
            : best,
        0
      )
    : results.reduce(
        (best, r, i) =>
          (r.metrics.r2Score || 0) > (results[best].metrics.r2Score || 0)
            ? i
            : best,
        0
      )

  // Chart data for comparison
  const comparisonData = results.map((r) => ({
    name: r.modelName
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()),
    ...(isClassification
      ? {
          Accuracy: Number(((r.metrics.accuracy || 0) * 100).toFixed(1)),
          Precision: Number(((r.metrics.precision || 0) * 100).toFixed(1)),
          Recall: Number(((r.metrics.recall || 0) * 100).toFixed(1)),
          "F1 Score": Number(((r.metrics.f1Score || 0) * 100).toFixed(1)),
        }
      : {
          "R2 Score": Number(((r.metrics.r2Score || 0) * 100).toFixed(1)),
        }),
  }))

  // Radar data for selected model
  const selected = results[selectedResultIndex]
  const radarData = isClassification
    ? [
        { metric: "Accuracy", value: (selected.metrics.accuracy || 0) * 100 },
        {
          metric: "Precision",
          value: (selected.metrics.precision || 0) * 100,
        },
        { metric: "Recall", value: (selected.metrics.recall || 0) * 100 },
        { metric: "F1 Score", value: (selected.metrics.f1Score || 0) * 100 },
      ]
    : []

  return (
    <div className="flex flex-col">
      <StepHeader
        title="Results"
        description="Compare model performance and select the best one."
        onNext={handleNext}
        onBack={handleBack}
        nextLabel="Export"
      />

      <div className="px-8 py-8">
        {/* Best model highlight */}
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-5 py-4">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Trophy className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Best Model:{" "}
              {results[bestIndex].modelName
                .replace(/-/g, " ")
                .replace(/\b\w/g, (c) => c.toUpperCase())}
            </p>
            <p className="text-xs text-muted-foreground">
              {isClassification
                ? `${((results[bestIndex].metrics.accuracy || 0) * 100).toFixed(1)}% accuracy`
                : `R2 Score: ${(results[bestIndex].metrics.r2Score || 0).toFixed(3)}`}
              {" - "}
              Trained in {results[bestIndex].metrics.trainingTime.toFixed(1)}s
            </p>
          </div>
        </div>

        {/* Comparison table */}
        <div className="rounded-lg border border-border bg-card overflow-hidden mb-8">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Model</TableHead>
                {isClassification ? (
                  <>
                    <TableHead className="text-right">Accuracy</TableHead>
                    <TableHead className="text-right">Precision</TableHead>
                    <TableHead className="text-right">Recall</TableHead>
                    <TableHead className="text-right">F1 Score</TableHead>
                  </>
                ) : (
                  <>
                    <TableHead className="text-right">RMSE</TableHead>
                    <TableHead className="text-right">MAE</TableHead>
                    <TableHead className="text-right">R2 Score</TableHead>
                  </>
                )}
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((r, i) => (
                <TableRow
                  key={i}
                  className={cn(
                    "cursor-pointer transition-colors",
                    selectedResultIndex === i && "bg-primary/5"
                  )}
                  onClick={() => setSelectedResult(i)}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium capitalize text-card-foreground">
                        {r.modelName.replace(/-/g, " ")}
                      </span>
                      {i === bestIndex && (
                        <Badge className="bg-primary text-primary-foreground text-[10px]">
                          Best
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  {isClassification ? (
                    <>
                      <TableCell className="text-right tabular-nums font-medium text-card-foreground">
                        {((r.metrics.accuracy || 0) * 100).toFixed(1)}%
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {((r.metrics.precision || 0) * 100).toFixed(1)}%
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {((r.metrics.recall || 0) * 100).toFixed(1)}%
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {((r.metrics.f1Score || 0) * 100).toFixed(1)}%
                      </TableCell>
                    </>
                  ) : (
                    <>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {(r.metrics.rmse || 0).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {(r.metrics.mae || 0).toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-medium text-card-foreground">
                        {(r.metrics.r2Score || 0).toFixed(3)}
                      </TableCell>
                    </>
                  )}
                  <TableCell className="text-right tabular-nums text-muted-foreground">
                    {r.metrics.trainingTime.toFixed(1)}s
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-2 gap-6">
          {/* Bar chart */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-card-foreground">
              Model Comparison
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} barSize={28}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border)"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{
                      fontSize: 11,
                      fill: "var(--muted-foreground)",
                    }}
                    axisLine={{ stroke: "var(--border)" }}
                  />
                  <YAxis
                    tick={{
                      fontSize: 11,
                      fill: "var(--muted-foreground)",
                    }}
                    axisLine={{ stroke: "var(--border)" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  {isClassification ? (
                    <>
                      <Bar
                        dataKey="Accuracy"
                        fill="var(--chart-1)"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="F1 Score"
                        fill="var(--chart-2)"
                        radius={[4, 4, 0, 0]}
                      />
                    </>
                  ) : (
                    <Bar
                      dataKey="R2 Score"
                      fill="var(--chart-1)"
                      radius={[4, 4, 0, 0]}
                    />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Radar chart (classification only) or detail card */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-4 text-sm font-semibold text-card-foreground">
              {isClassification
                ? `${selected.modelName.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} - Detail`
                : "Model Details"}
            </h3>
            {isClassification && radarData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis
                      dataKey="metric"
                      tick={{
                        fontSize: 11,
                        fill: "var(--muted-foreground)",
                      }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 100]}
                      tick={{
                        fontSize: 10,
                        fill: "var(--muted-foreground)",
                      }}
                    />
                    <Radar
                      dataKey="value"
                      stroke="var(--primary)"
                      fill="var(--primary)"
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-64 flex-col items-center justify-center gap-2">
                <TrendingUp className="size-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground text-center">
                  Select a row in the table to view detailed metrics.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
