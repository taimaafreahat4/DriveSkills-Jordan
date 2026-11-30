import { notFound } from "next/navigation"
import { isDemoEnabled } from "@/lib/demo-mode"
import { DashboardOverview } from "@/components/dashboard-overview"
import { DashboardShell } from "@/components/dashboard-shell"
import DrivingGame from "@/app/dashboard/game2/page"
import Instructors from "@/app/dashboard/game/page"
import LearningResources from "@/app/dashboard/book/page"
import TrainingPage from "@/app/dashboard/training/page"
import { AnalysisDashboard } from "@/components/analysis-dashboard"
import { PracticalTestView } from "@/components/practical-test-view"
import { TestDatesView } from "@/components/test-dates-view"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const theoryScore = 92

function sampleAppointment(type: string, days: number) {
  const start = new Date(Date.now() + days * 86400000)
  const end = new Date(start.getTime() + 3600000)
  return { id: type, test_date: start.toISOString().slice(0, 10), location: "Amman (demo)", start_time: start.toISOString(), end_time: end.toISOString() }
}

export default async function DemoPage({ params }: { params: Promise<{ section?: string[] }> }) {
  if (!isDemoEnabled()) notFound()

  const { section = [] } = await params
  if (section.length > 1) notFound()

  let content
  switch (section[0]) {
    case undefined:
      content = <DashboardOverview demo theoryScore={theoryScore} practicalGrade={null} finalGrade={null} />
      break
    case "game2":
      content = <DrivingGame />
      break
    case "game":
      content = <Instructors />
      break
    case "book":
      content = <LearningResources />
      break
    case "training":
      content = <TrainingPage />
      break
    case "practical":
      content = <PracticalTestView demo userId="demo" theoryScore={theoryScore} hasBookedTest isWithinTestWindow />
      break
    case "analysis":
      content = <AnalysisDashboard attempts={[{ id: "demo", total_score: 87, ai_total_score: 56, manual_total_score: 31, created_at: new Date().toISOString() }]} />
      break
    case "scores":
      content = <DemoCard title="My Scores">Theory exam: {theoryScore}/100 · Passed. Practical exam: not taken.</DemoCard>
      break
    case "test-dates":
      content = <TestDatesView demo userId="demo" selections={[]} theoryDates={[sampleAppointment("theory", 1)]} practicalDates={[sampleAppointment("practical", 2)]} />
      break
    default:
      notFound()
  }

  return (
    <DashboardShell demo user={{ id: "demo", fullName: "Demo Driver", email: "demo@example.test" }}>
      <p className="border-b bg-muted px-6 py-3 text-sm text-muted-foreground">
        Demo mode · Sample data · No changes are saved
      </p>
      {content}
    </DashboardShell>
  )
}

function DemoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="m-6 max-w-2xl">
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
