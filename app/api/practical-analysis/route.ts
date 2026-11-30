import { Client, handle_file } from "@gradio/client"
import { createClient } from "@/lib/supabase/server"

export const runtime = "nodejs"
export const maxDuration = 120

const models = {
  face: { space: "taimaa47/behavior-seatbelt", endpoint: "/predict_combined_video", input: "video_file", scoresIndex: 0 },
  parking: { space: "shahednazzal/parking", endpoint: "/analyze_video", input: "video_input", scoresIndex: 1 },
  road: { space: "shahednazzal/road_model", endpoint: "/process_video", input: "video_path", scoresIndex: 1 },
} as const

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return Response.json({ error: "Sign in to run live video analysis." }, { status: 401 })

  const form = await request.formData().catch(() => null)
  const type = form?.get("type")
  const video = form?.get("video")
  if (
    (type !== "face" && type !== "parking" && type !== "road") ||
    !(video instanceof File) || !video.type.startsWith("video/") || video.size === 0
  ) {
    return Response.json({ error: "Choose a video and a valid analysis step." }, { status: 400 })
  }
  if (video.size > 30 * 1024 * 1024) {
    return Response.json({ error: "Choose a video smaller than 30 MB." }, { status: 413 })
  }

  const model = models[type]
  try {
    const client = await Client.connect(model.space)
    const result = await client.predict(model.endpoint, { [model.input]: handle_file(video) })
    const scores = Array.isArray(result.data) ? result.data[model.scoresIndex] : result.data
    const outputVideo = Array.isArray(result.data) ? result.data[1 - model.scoresIndex] : null
    if (!scores || typeof scores !== "object") {
      return Response.json({ error: "The model returned no usable scores. Check the video and try again." }, { status: 502 })
    }
    return Response.json({ scores, outputVideo })
  } catch {
    return Response.json({
      error: "Could not reach the video analysis model. If it is waking up, wait a minute and retry.",
    }, { status: 502 })
  }
}
