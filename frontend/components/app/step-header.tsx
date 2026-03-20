"use client"

import { useRouter } from "next/navigation"
import { usePipelineStore } from "@/lib/store"
import { PIPELINE_STEPS } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ArrowLeft, ArrowRight } from "lucide-react"

interface StepHeaderProps {
  title: string
  description: string
  onNext?: () => void
  onBack?: () => void
  nextLabel?: string
  nextDisabled?: boolean
  hideBack?: boolean
  /** Override the default next route (derived from PIPELINE_STEPS) */
  nextRoute?: string
  backRoute?: string
}

export function StepHeader({
  title,
  description,
  onNext,
  onBack,
  nextLabel = "Continue",
  nextDisabled = false,
  hideBack = false,
  nextRoute,
  backRoute,
}: StepHeaderProps) {
  const router = useRouter()
  const currentStep = usePipelineStore((s) => s.currentStep)
  const currentIndex = PIPELINE_STEPS.findIndex((s) => s.id === currentStep)
  const progress = (currentIndex / (PIPELINE_STEPS.length - 1)) * 100

  const handleBack = () => {
    if (onBack) {
      onBack()
    } else if (backRoute) {
      router.push(backRoute)
    }
  }

  const handleNext = () => {
    if (onNext) {
      onNext()
    } else if (nextRoute) {
      router.push(nextRoute)
    }
  }

  return (
    <header className="flex flex-col gap-4 border-b border-border px-8 py-6">
      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className="h-1 flex-1 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {currentIndex + 1}/{PIPELINE_STEPS.length}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="flex items-center gap-2">
          {!hideBack && (onBack || backRoute) && (
            <Button variant="ghost" size="sm" onClick={handleBack}>
              <ArrowLeft className="mr-1.5 size-3.5" />
              Back
            </Button>
          )}
          {(onNext || nextRoute) && (
            <Button size="sm" onClick={handleNext} disabled={nextDisabled}>
              {nextLabel}
              <ArrowRight className="ml-1.5 size-3.5" />
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
