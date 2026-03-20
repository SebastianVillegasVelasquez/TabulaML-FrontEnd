"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { usePipelineStore } from "@/lib/store"
import { PIPELINE_STEPS, type PipelineStep } from "@/lib/types"

/**
 * Route guard for pipeline steps.
 * Redirects the user back to the correct step if they try to skip ahead.
 *
 * Usage: call useStepGuard("inspection") at the top of the inspection page.
 */
export function useStepGuard(requiredStep: PipelineStep) {
  const router = useRouter()
  const completedSteps = usePipelineStore((s) => s.completedSteps)
  const setStep = usePipelineStore((s) => s.setStep)

  useEffect(() => {
    const stepIndex = PIPELINE_STEPS.findIndex((s) => s.id === requiredStep)

    // First step never needs guarding
    if (stepIndex === 0) {
      setStep(requiredStep)
      return
    }

    // The previous step must be completed to access this one
    const previousStep = PIPELINE_STEPS[stepIndex - 1]
    if (!completedSteps.includes(previousStep.id)) {
      // Find the furthest accessible step
      let furthestAccessible = PIPELINE_STEPS[0]
      for (let i = 0; i < PIPELINE_STEPS.length; i++) {
        if (i === 0 || completedSteps.includes(PIPELINE_STEPS[i - 1].id)) {
          furthestAccessible = PIPELINE_STEPS[i]
        } else {
          break
        }
      }
      router.replace(furthestAccessible.path)
      return
    }

    setStep(requiredStep)
  }, [requiredStep, completedSteps, router, setStep])
}
