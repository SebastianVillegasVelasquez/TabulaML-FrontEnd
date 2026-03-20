"use client"

import { useRouter } from "next/navigation"
import { StepHeader } from "@/components/app/step-header"
import { usePipelineStore } from "@/lib/store"
import { useStepGuard } from "@/hooks/use-step-guard"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

const DTYPE_COLORS: Record<string, string> = {
  numeric: "bg-chart-1/10 text-chart-1 border-chart-1/20",
  categorical: "bg-chart-2/10 text-chart-2 border-chart-2/20",
  datetime: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  text: "bg-chart-5/10 text-chart-5 border-chart-5/20",
  boolean: "bg-primary/10 text-primary border-primary/20",
}

export default function InspectionPage() {
  useStepGuard("inspection")

  const router = useRouter()
  const dataset = usePipelineStore((s) => s.dataset)
  const completeStep = usePipelineStore((s) => s.completeStep)

  if (!dataset) return null

  const handleNext = () => {
    completeStep("inspection")
    router.push("/app/preprocessing")
  }

  const handleBack = () => {
    router.push("/app/upload")
  }

  const totalNulls = dataset.columnInfo.reduce((a, c) => a + c.nullCount, 0)
  const hasHighCardinality = dataset.columnInfo.some(
    (c) => c.dtype === "categorical" && c.unique > 20
  )

  return (
    <div className="flex flex-col">
      <StepHeader
        title="Data Inspection"
        description="Automated exploratory data analysis of your dataset."
        onNext={handleNext}
        onBack={handleBack}
      />

      <div className="px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <SummaryCard label="Total Rows" value={dataset.rows.toLocaleString()} />
          <SummaryCard label="Total Columns" value={dataset.columns.toString()} />
          <SummaryCard label="Missing Values" value={totalNulls.toString()} alert={totalNulls > 0} />
          <SummaryCard
            label="Numeric Features"
            value={dataset.columnInfo.filter((c) => c.dtype === "numeric").length.toString()}
          />
        </div>

        <Tabs defaultValue="overview" className="gap-0">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="statistics">Statistics</TabsTrigger>
            <TabsTrigger value="quality">Data Quality</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-4">
            <div className="rounded-lg border border-border bg-card overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Column</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Unique</TableHead>
                    <TableHead className="text-right">Nulls</TableHead>
                    <TableHead>Sample Values</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dataset.columnInfo.map((col) => (
                    <TableRow key={col.name}>
                      <TableCell className="font-mono text-xs font-medium text-card-foreground">
                        {col.name}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] font-medium capitalize",
                            DTYPE_COLORS[col.dtype]
                          )}
                        >
                          {col.dtype}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {col.unique}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        <span
                          className={cn(
                            col.nullCount > 0
                              ? "text-destructive"
                              : "text-muted-foreground"
                          )}
                        >
                          {col.nullCount}
                        </span>
                        {col.nullCount > 0 && (
                          <span className="ml-1 text-xs text-muted-foreground">
                            ({col.nullPercent.toFixed(1)}%)
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground font-mono">
                        {col.sample.slice(0, 3).join(", ")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="statistics" className="mt-4">
            <div className="rounded-lg border border-border bg-card overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Column</TableHead>
                    <TableHead className="text-right">Mean</TableHead>
                    <TableHead className="text-right">Std Dev</TableHead>
                    <TableHead className="text-right">Min</TableHead>
                    <TableHead className="text-right">Max</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dataset.columnInfo
                    .filter((c) => c.dtype === "numeric")
                    .map((col) => (
                      <TableRow key={col.name}>
                        <TableCell className="font-mono text-xs font-medium text-card-foreground">
                          {col.name}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          {col.mean?.toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          {col.std?.toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          {col.min?.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          {col.max?.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Quality Tab */}
          <TabsContent value="quality" className="mt-4">
            <div className="flex flex-col gap-3">
              {totalNulls > 0 && (
                <QualityAlert
                  type="warning"
                  title="Missing Values Detected"
                  description={`${totalNulls} missing values found across ${
                    dataset.columnInfo.filter((c) => c.nullCount > 0).length
                  } columns. Consider imputation in the preprocessing step.`}
                />
              )}
              {hasHighCardinality && (
                <QualityAlert
                  type="info"
                  title="High Cardinality Column"
                  description="Some categorical columns have high cardinality (>20 unique values). Consider encoding strategies carefully."
                />
              )}
              {totalNulls === 0 && !hasHighCardinality && (
                <QualityAlert
                  type="success"
                  title="Data Quality Looks Good"
                  description="No major quality issues detected in your dataset."
                />
              )}

              {/* Per-column quality */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                {dataset.columnInfo.map((col) => (
                  <div
                    key={col.name}
                    className="flex items-center justify-between rounded-lg border border-border bg-card p-3"
                  >
                    <div>
                      <p className="text-sm font-medium font-mono text-card-foreground">
                        {col.name}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {col.dtype}
                      </p>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="h-1.5 w-20 rounded-full bg-muted overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            col.nullPercent === 0
                              ? "bg-success"
                              : col.nullPercent < 5
                                ? "bg-warning"
                                : "bg-destructive"
                          )}
                          style={{
                            width: `${100 - col.nullPercent}%`,
                          }}
                        />
                      </div>
                      <span className="mt-1 text-[10px] tabular-nums text-muted-foreground">
                        {(100 - col.nullPercent).toFixed(1)}% complete
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function SummaryCard({
  label,
  value,
  alert,
}: {
  label: string
  value: string
  alert?: boolean
}) {
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 text-2xl font-semibold tabular-nums",
          alert ? "text-warning" : "text-card-foreground"
        )}
      >
        {value}
      </p>
    </div>
  )
}

function QualityAlert({
  type,
  title,
  description,
}: {
  type: "warning" | "info" | "success"
  title: string
  description: string
}) {
  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-3",
        type === "warning" && "border-warning/30 bg-warning/5",
        type === "info" && "border-primary/30 bg-primary/5",
        type === "success" && "border-success/30 bg-success/5"
      )}
    >
      <p
        className={cn(
          "text-sm font-medium",
          type === "warning" && "text-warning-foreground",
          type === "info" && "text-primary",
          type === "success" && "text-success"
        )}
      >
        {title}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
    </div>
  )
}
