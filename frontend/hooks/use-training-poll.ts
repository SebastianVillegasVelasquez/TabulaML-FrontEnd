import { useEffect, useRef, useCallback } from "react"
import { usePipelineStore } from "@/lib/store"
import { getTrainingStatus } from "@/services/api/training.service"
import type { TrainingJobStatus } from "@/lib/types"

const POLL_INTERVAL_MS = 2000

/**
 * Polls the backend for training job status when a job is in progress.
 * Updates the Zustand store with status, progress, and results.
 *
 * The hook auto-starts when trainingJobId is set and status is "pending" or "running".
 * It auto-stops when status reaches "completed" or "failed".
 */
export function useTrainingPoll() {
  const jobId = usePipelineStore((s) => s.trainingJobId)
  const status = usePipelineStore((s) => s.trainingStatus)
  const setTrainingStatus = usePipelineStore((s) => s.setTrainingStatus)
  const setTrainingProgress = usePipelineStore((s) => s.setTrainingProgress)
  const setResults = usePipelineStore((s) => s.setResults)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const poll = useCallback(async () => {
    if (!jobId) return

    try {
      const job = await getTrainingStatus(jobId)
      setTrainingStatus(job.status)
      setTrainingProgress(job.progress)

      if (job.results?.length > 0) {
        setResults(job.results)
      }

      if (job.status === "completed" || job.status === "failed") {
        stopPolling()
      }
    } catch {
      // On network error, keep polling -- the backend may be temporarily unavailable
    }
  }, [jobId, setTrainingStatus, setTrainingProgress, setResults, stopPolling])

  useEffect(() => {
    const shouldPoll =
      jobId && (status === "pending" || status === "running")

    if (shouldPoll) {
      // Immediate first poll
      poll()
      intervalRef.current = setInterval(poll, POLL_INTERVAL_MS)
    }

    return stopPolling
  }, [jobId, status, poll, stopPolling])

  return { stopPolling }
}
