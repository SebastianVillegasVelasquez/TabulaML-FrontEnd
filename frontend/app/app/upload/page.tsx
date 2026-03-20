"use client"

import { useState, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { StepHeader } from "@/components/app/step-header"
import { usePipelineStore } from "@/lib/store"
import { useStepGuard } from "@/hooks/use-step-guard"
import { MOCK_DATASET } from "@/lib/mock-data"
import { Upload, FileSpreadsheet, X, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function UploadPage() {
  useStepGuard("upload")

  const router = useRouter()
  const dataset = usePipelineStore((s) => s.dataset)
  const setDataset = usePipelineStore((s) => s.setDataset)
  const clearDataset = usePipelineStore((s) => s.clearDataset)
  const completeStep = usePipelineStore((s) => s.completeStep)
  const setPreprocessing = usePipelineStore((s) => s.setPreprocessing)

  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(
    (_file: File) => {
      setIsProcessing(true)

      // In a real app this would call:
      // const result = await uploadDataset(file)
      // setDataset(result.metadata, result.datasetId)
      //
      // For now, simulate with mock data:
      setTimeout(() => {
        setDataset(MOCK_DATASET, "mock-dataset-001")
        setPreprocessing({
          targetColumn:
            MOCK_DATASET.columnInfo[MOCK_DATASET.columnInfo.length - 1].name,
          featureColumns: MOCK_DATASET.columnInfo
            .slice(0, -1)
            .map((c) => c.name),
        })
        setIsProcessing(false)
      }, 1200)
    },
    [setDataset, setPreprocessing]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const handleNext = () => {
    completeStep("upload")
    router.push("/app/inspection")
  }

  return (
    <div className="flex flex-col">
      <StepHeader
        title="Upload Dataset"
        description="Import a CSV file to begin your machine learning pipeline."
        onNext={handleNext}
        nextDisabled={!dataset}
        hideBack
      />

      <div className="mx-auto w-full max-w-2xl px-8 py-10">
        {!dataset ? (
          <>
            {/* Drop zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-8 py-16 transition-all duration-200",
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40 hover:bg-muted/50"
              )}
              role="button"
              tabIndex={0}
              aria-label="Upload CSV file"
            >
              {isProcessing ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="size-12 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  <p className="text-sm font-medium text-foreground">
                    Processing your dataset...
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex size-14 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                    <Upload className="size-6" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-foreground">
                    Drop your CSV file here, or click to browse
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Supports .csv files up to 50MB
                  </p>
                </>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFile(file)
              }}
            />

            {/* Demo button */}
            <div className="mt-6 flex items-center justify-center">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  handleFile(new File([], "customer_data.csv"))
                }
              >
                <FileSpreadsheet className="mr-2 size-3.5" />
                Load demo dataset
              </Button>
            </div>

            {/* Info */}
            <div className="mt-8 rounded-lg border border-border bg-card p-4">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                <div className="text-xs text-muted-foreground leading-relaxed">
                  <p className="font-medium text-foreground mb-1">
                    What happens after upload?
                  </p>
                  <p>
                    Your data will be sent to the backend for automatic analysis.
                    Column types, missing values, and statistics will be detected
                    server-side and returned for display.
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Dataset preview card */
          <div className="rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-success/10">
                  <FileSpreadsheet className="size-5 text-success" />
                </div>
                <div>
                  <p className="text-sm font-medium text-card-foreground">
                    {dataset.fileName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {dataset.sizeKB} KB
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={clearDataset}>
                <X className="size-4" />
                <span className="sr-only">Remove dataset</span>
              </Button>
            </div>
            <div className="grid grid-cols-3 divide-x divide-border">
              <div className="px-5 py-4 text-center">
                <p className="text-2xl font-semibold tabular-nums text-card-foreground">
                  {dataset.rows.toLocaleString()}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Rows</p>
              </div>
              <div className="px-5 py-4 text-center">
                <p className="text-2xl font-semibold tabular-nums text-card-foreground">
                  {dataset.columns}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Columns
                </p>
              </div>
              <div className="px-5 py-4 text-center">
                <p className="text-2xl font-semibold tabular-nums text-card-foreground">
                  {dataset.columnInfo.reduce((a, c) => a + c.nullCount, 0)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Missing Values
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
