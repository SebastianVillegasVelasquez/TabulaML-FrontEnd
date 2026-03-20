import Link from "next/link"
import {
  Brain,
  Upload,
  Search,
  Settings2,
  Zap,
  BarChart3,
  Download,
  ArrowRight,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const PIPELINE_FLOW = [
  {
    icon: Upload,
    title: "Upload Dataset",
    description: "Drag and drop your CSV file. Supports files up to 50MB.",
  },
  {
    icon: Search,
    title: "Data Inspection",
    description: "Automated EDA detects types, nulls, and distributions.",
  },
  {
    icon: Settings2,
    title: "Preprocessing",
    description: "Configure cleaning, scaling, encoding, and train/test split.",
  },
  {
    icon: Brain,
    title: "Model Selection",
    description: "Choose from classification and regression algorithms.",
  },
  {
    icon: Zap,
    title: "Training",
    description: "The backend trains your models in real time with live progress.",
  },
  {
    icon: BarChart3,
    title: "Results",
    description: "Compare accuracy, precision, recall, F1, RMSE, and more.",
  },
  {
    icon: Download,
    title: "Export",
    description: "Download the model, a report, or a production inference script.",
  },
]

const BENEFITS = [
  "No ML code required -- guided pipeline handles everything",
  "All heavy computation runs on the server (Python / FastAPI)",
  "Compare multiple models side-by-side with real metrics",
  "Export production-ready .pkl models and inference scripts",
]

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* ── Navbar ──────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
              <Brain className="size-4 text-primary-foreground" />
            </div>
            <span className="text-base font-semibold tracking-tight">
              NeuralForge
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/app/upload"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Dashboard
            </Link>
            <Button asChild size="sm">
              <Link href="/app/upload">
                Get Started
                <ArrowRight className="ml-1.5 size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 mb-6">
          <Zap className="size-3.5 text-primary" />
          <span className="text-xs font-medium text-primary">
            AutoML for everyone
          </span>
        </div>
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance leading-tight sm:text-5xl">
          Train ML models from your browser.
          <span className="text-primary"> No code needed.</span>
        </h1>
        <p className="mt-5 max-w-lg text-base text-muted-foreground leading-relaxed text-pretty">
          NeuralForge guides you from raw CSV to a production-ready model in seven simple steps.
          Upload, configure, train, and export -- all through an intuitive interface.
        </p>
        <div className="mt-8 flex items-center gap-3">
          <Button asChild size="lg">
            <Link href="/app/upload">
              Start a Pipeline
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href="#how-it-works">
              See How It Works
            </a>
          </Button>
        </div>
      </section>

      {/* ── How it Works ───────────────────────────────────────── */}
      <section id="how-it-works" className="border-t border-border bg-muted/30">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <div className="text-center mb-14">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl text-balance">
              Seven steps to a trained model
            </h2>
            <p className="mt-3 text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
              A guided pipeline that takes your raw data through inspection, preprocessing, training, and export.
            </p>
          </div>

          <div className="grid gap-px rounded-xl border border-border bg-border overflow-hidden sm:grid-cols-2 lg:grid-cols-3">
            {PIPELINE_FLOW.map((step, index) => (
              <div
                key={step.title}
                className="flex flex-col items-start bg-card p-6"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-xs font-semibold text-primary tabular-nums">
                    {index + 1}
                  </span>
                  <step.icon className="size-4 text-muted-foreground" />
                </div>
                <h3 className="text-sm font-semibold text-card-foreground">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
            {/* Fill last grid cell */}
            <div className="flex flex-col items-center justify-center bg-primary/5 p-6">
              <p className="text-sm font-semibold text-primary mb-2">
                Ready to try it?
              </p>
              <Button asChild size="sm" variant="outline">
                <Link href="/app/upload">
                  Start Now
                  <ArrowRight className="ml-1.5 size-3" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Who is it for ──────────────────────────────────────── */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl text-balance">
                Built for students and professionals
              </h2>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-md">
                Whether you are learning ML concepts or building quick prototypes,
                NeuralForge gets you from data to model without writing a single line of Python.
              </p>
              <ul className="mt-6 flex flex-col gap-3">
                {BENEFITS.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-start gap-2.5 text-sm text-foreground"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span className="leading-relaxed">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-border bg-card p-8">
              <div className="flex flex-col gap-4">
                <FeatureCard
                  label="For Students"
                  text="Understand ML pipelines hands-on without writing boilerplate code. Focus on concepts, not syntax."
                />
                <FeatureCard
                  label="For Professionals"
                  text="Rapidly prototype models on new datasets. Export production-ready artifacts and reproducible notebooks."
                />
                <FeatureCard
                  label="For Teams"
                  text="Share trained models, reports, and configurations across your team with consistent results."
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────── */}
      <section className="border-t border-border bg-muted/30">
        <div className="mx-auto flex max-w-5xl flex-col items-center px-6 py-20 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl text-balance">
            Start training your first model
          </h2>
          <p className="mt-3 max-w-md text-sm text-muted-foreground leading-relaxed">
            Upload a CSV, follow the guided pipeline, and have a trained model in minutes.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/app/upload">
              Launch Pipeline
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────── */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-2">
            <div className="flex size-6 items-center justify-center rounded-md bg-primary">
              <Brain className="size-3 text-primary-foreground" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              NeuralForge
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Powered by FastAPI + Next.js
          </p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ label, text }: { label: string; text: string }) {
  return (
    <div className="rounded-lg border border-border bg-background px-5 py-4">
      <p className="text-sm font-semibold text-foreground">{label}</p>
      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
        {text}
      </p>
    </div>
  )
}
