"use client"

import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const checks = {
  face: { label: "Driver and seatbelt", guidance: "Use a front-facing clip with the driver and seatbelt clearly visible." },
  parking: { label: "Parking", guidance: "Use an exterior clip showing the car and the parking cones." },
  road: { label: "Road driving", guidance: "Use a forward-facing road clip showing traffic, lanes, and signs." },
} as const

type Check = keyof typeof checks
type Score = string | number
type ModelReport = {
  behavior_score?: { score_out_of_2: number }
  seatbelt_score?: { score_out_of_2: number }
  alignment?: string
  stability?: string
  achieved_marks?: number
  total_marks?: number
  categories?: { name: string; score: number; max: number }[]
}

function scoreRows(type: Check, report: ModelReport): [string, Score][] {
  switch (type) {
    case "face":
      return [["Driver behavior", `${report.behavior_score?.score_out_of_2}/2`], ["Seatbelt", `${report.seatbelt_score?.score_out_of_2}/2`]]
    case "parking":
      return [["Alignment", report.alignment ?? "—"], ["Stability", report.stability ?? "—"]]
    case "road":
      return [
        ["Road driving total", `${report.achieved_marks}/${report.total_marks}`],
        ...(report.categories ?? []).map((category): [string, Score] => [category.name, `${category.score}/${category.max}`]),
      ]
  }
}

export function LiveDrivingAnalysis({ demo = false }: { demo?: boolean }) {
  const [type, setType] = useState<Check>("face")
  const [video, setVideo] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [report, setReport] = useState<ModelReport | null>(null)

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!video || busy) return
    setReport(null)
    setError("")
    if (video.size > 4_000_000) {
      setError("Choose or compress a short clip to under 4 MB.")
      return
    }

    const data = new FormData()
    data.set("type", type)
    data.set("video", video)
    setBusy(true)
    try {
      const response = await fetch("/api/practical-analysis", {
        method: "POST",
        headers: demo ? { "x-driveskills-demo": "1" } : undefined,
        body: data,
        signal: AbortSignal.timeout(105_000),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok || !result?.scores) {
        throw new Error(result?.error || "Video analysis did not finish. Try a shorter clip or retry in a minute.")
      }
      setReport(result.scores)
    } catch (failure) {
      setError(failure instanceof Error && failure.name !== "TimeoutError"
        ? failure.message
        : "The model took too long to respond. Try again in a minute.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="mx-6 my-6">
      <CardHeader><CardTitle>Analyze a driving video</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={analyze} className="grid max-w-xl gap-3">
          <label htmlFor="analysis-type" className="text-sm font-medium">Analysis type</label>
          <select id="analysis-type" value={type} disabled={busy} className="rounded-md border bg-background p-2"
            onChange={(event) => { setType(event.target.value as Check); setReport(null); setError("") }}>
            {Object.entries(checks).map(([key, check]) => <option key={key} value={key}>{check.label}</option>)}
          </select>
          <p className="text-sm text-muted-foreground">{checks[type].guidance}</p>
          <label htmlFor="analysis-video" className="text-sm font-medium">Video file (up to 4 MB)</label>
          <input id="analysis-video" type="file" accept="video/*" required disabled={busy}
            onChange={(event) => { setVideo(event.target.files?.[0] ?? null); setReport(null); setError("") }} />
          <p className="text-sm text-muted-foreground">Choosing Analyze sends the clip to Hugging Face for processing. Use a clip you have permission to share.</p>
          <Button type="submit" disabled={!video || busy}>{busy ? "Waiting for the video model…" : "Analyze video"}</Button>
        </form>
        {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        {report && (
          <section className="mt-5" aria-live="polite">
            <h2 className="font-semibold">Model result for this clip</h2>
            <dl className="mt-2 grid max-w-xl gap-1 text-sm">
              {scoreRows(type, report).map(([label, score]) => (
                <div key={label} className="flex justify-between gap-3 border-b py-1"><dt>{label}</dt><dd>{score}</dd></div>
              ))}
            </dl>
            <p className="mt-2 text-sm text-muted-foreground">This estimate describes the uploaded clip and is for practice.</p>
          </section>
        )}
      </CardContent>
    </Card>
  )
}
