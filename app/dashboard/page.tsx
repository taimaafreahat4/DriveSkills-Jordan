import { createClient } from "@/lib/supabase/server"
import { DashboardOverview } from "@/components/dashboard-overview"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const [theoryScoresRes, practicalGradesRes, finalGradesRes] = await Promise.all([
    supabase
      .from("theory_test_scores")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("practical_test_grades")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("practical_test_grades")
      .select("total_score")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1),
  ])

  const theoryScore   = theoryScoresRes.data?.[0]?.score ?? null
  const practicalGrade = practicalGradesRes.data?.[0] ?? null
  const finalGrade    = finalGradesRes.data?.[0]?.total_score ?? null

  return <DashboardOverview theoryScore={theoryScore} practicalGrade={practicalGrade} finalGrade={finalGrade} />
}
