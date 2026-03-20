"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { usePipelineStore } from "@/lib/store"
import { PIPELINE_STEPS, type PipelineStep } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
  Upload,
  Search,
  Settings2,
  Brain,
  Zap,
  BarChart3,
  Download,
  Check,
  ChevronLeft,
} from "lucide-react"

const STEP_ICONS: Record<PipelineStep, React.ElementType> = {
  upload: Upload,
  inspection: Search,
  preprocessing: Settings2,
  "model-selection": Brain,
  training: Zap,
  results: BarChart3,
  export: Download,
}

export function AppSidebar() {
  const pathname = usePathname()
  const completedSteps = usePipelineStore((s) => s.completedSteps)
  const currentStep = usePipelineStore((s) => s.currentStep)

  const currentIndex = PIPELINE_STEPS.findIndex((s) => s.id === currentStep)

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary">
            <Brain className="size-4 text-sidebar-primary-foreground" />
          </div>
          <span className="text-base font-semibold tracking-tight text-sidebar-foreground group-hover:text-sidebar-primary transition-colors">
            NeuralForge
          </span>
        </Link>
      </div>

      {/* Steps */}
      <nav className="flex-1 px-3 py-4" aria-label="Pipeline steps">
        <p className="mb-3 px-3 text-xs font-medium uppercase tracking-wider text-sidebar-foreground/50">
          Pipeline
        </p>
        <ul className="flex flex-col gap-0.5">
          {PIPELINE_STEPS.map((step, index) => {
            const Icon = STEP_ICONS[step.id]
            const isActive = step.id === currentStep
            const isCompleted = completedSteps.includes(step.id)
            const isReachable = index <= currentIndex || isCompleted

            return (
              <li key={step.id}>
                {isReachable ? (
                  <Link
                    href={step.path}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                      isActive &&
                        "bg-sidebar-accent text-sidebar-primary-foreground",
                      !isActive &&
                        "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                    )}
                    aria-current={isActive ? "step" : undefined}
                  >
                    <StepIcon
                      Icon={Icon}
                      isActive={isActive}
                      isCompleted={isCompleted}
                    />
                    <StepLabel
                      label={step.label}
                      description={step.description}
                      isActive={isActive}
                    />
                  </Link>
                ) : (
                  <span
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium cursor-not-allowed text-sidebar-foreground/30"
                    aria-disabled="true"
                  >
                    <StepIcon
                      Icon={Icon}
                      isActive={false}
                      isCompleted={false}
                    />
                    <StepLabel
                      label={step.label}
                      description={step.description}
                      isActive={false}
                    />
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border px-4 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors"
        >
          <ChevronLeft className="size-3.5" />
          Back to Home
        </Link>
      </div>
    </aside>
  )
}

function StepIcon({
  Icon,
  isActive,
  isCompleted,
}: {
  Icon: React.ElementType
  isActive: boolean
  isCompleted: boolean
}) {
  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-md text-xs",
        isActive && "bg-sidebar-primary text-sidebar-primary-foreground",
        isCompleted &&
          !isActive &&
          "bg-success text-success-foreground",
        !isActive &&
          !isCompleted &&
          "bg-sidebar-foreground/10 text-sidebar-foreground/50"
      )}
    >
      {isCompleted && !isActive ? (
        <Check className="size-3.5" />
      ) : (
        <Icon className="size-3.5" />
      )}
    </span>
  )
}

function StepLabel({
  label,
  description,
  isActive,
}: {
  label: string
  description: string
  isActive: boolean
}) {
  return (
    <div className="flex flex-col items-start">
      <span className="leading-tight">{label}</span>
      {isActive && (
        <span className="text-[11px] font-normal text-sidebar-foreground/60 leading-tight mt-0.5">
          {description}
        </span>
      )}
    </div>
  )
}
