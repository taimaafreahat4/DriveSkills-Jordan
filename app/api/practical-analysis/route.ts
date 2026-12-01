import { Client, handle_file } from "@gradio/client"
import { createClient } from "@/lib/supabase/server"
import { isDemoEnabled } from "@/lib/demo-mode"

export const runtime = "nodejs"
export const maxDuration = 120

const models = {
  face: { space: "taimaa47/behavior-seatbelt", endpoint: "/predict_combined_video", input: "video_file", scoresIndex: 0 },
  parking: { space: "shahednazzal/parking", endpoint: "/analyze_video", input: "video_input", scoresIndex: 1 },
  road: { space: "shahednazzal/road_model", endpoint: "/process_video", input: "video_path", scoresIndex: 1 },
} as const

export async function POST(request: Request) {
  if (!(isDemoEnabled() && request.headers.get("x-driveskills-demo") === "1")) {
    const configured = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    const user = configured ? (await (await createClient()).auth.getUser()).data.user : null
    if (!user) return Response.json({ error: "Sign in to run live video analysis." }, { status: 401 })
  }

  // Leave room for multipart headers under the Vercel Functions request limit.
  if (Number(request.headers.get("content-length")) > 4_300_000) {
    return Response.json({ error: "Choose a video smaller than 4 MB." }, { status: 413 })
  }
  const form = await request.formData().catch(() => null)
  const type = form?.get("type")
  const video = form?.get("video")
  if (
    (type !== "face" && type !== "parking" && type !== "road") ||
    !(video instanceof File) || !video.type.startsWith("video/") || video.size === 0
  ) {
    return Response.json({ error: "Choose a video and a valid analysis step." }, { status: 400 })
  }
  if (video.size > 4_000_000) {
    return Response.json({ error: "Choose a video smaller than 4 MB." }, { status: 413 })
  }

  const model = models[type]
  let client: Client | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const prediction = async () => {
      client = await Client.connect(model.space)
      if (expired) {
        client.close()
        throw new Error("Analysis expired")
      }
      return client.predict(model.endpoint, { [model.input]: handle_file(video) })
    }
    let expired = false
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        expired = true
        reject(new Error("Analysis expired"))
      }, 95_000)
    })
    const result = await Promise.race([prediction(), timeout])
    const scores = Array.isArray(result.data) ? result.data[model.scoresIndex] : result.data
    const outputVideo = Array.isArray(result.data) ? result.data[1 - model.scoresIndex] : null
    if (!usableScores(type, scores)) {
      return Response.json({ error: "The model did not report enough usable evidence to score this clip. Try a clear clip for the selected analysis." }, { status: 422 })
    }
    return Response.json({ scores, outputVideo })
  } catch {
    return Response.json({
      error: "The video model is unavailable or took too long. Wait a minute and try again.",
    }, { status: 503 })
  } finally {
    clearTimeout(timer)
    client?.close()
  }
}

function usableScores(type: keyof typeof models, result: unknown) {
  if (!result || typeof result !== "object" || Array.isArray(result)) return false
  const scores = result as Record<string, unknown>
  if ("error" in scores) return false
  if (type === "face") {
    const behavior = scores.behavior_score as { score_out_of_2?: unknown } | undefined
    const seatbelt = scores.seatbelt_score as { score_out_of_2?: unknown } | undefined
    return Number.isFinite(behavior?.score_out_of_2) && Number.isFinite(seatbelt?.score_out_of_2) &&
      Array.isArray(scores.results) && scores.results.some((frame) => Number.isInteger(frame?.behavior?.class_id))
  }
  if (type === "parking") {
    return Number.isFinite(scores.alignment_score) && Number.isFinite(scores.stability_score) &&
      typeof scores.frames_analyzed === "number" && scores.frames_analyzed > 0
  }
  return Number.isFinite(scores.achieved_marks) && Number.isFinite(scores.total_marks) &&
    Array.isArray(scores.categories) && scores.categories.length > 0
}
