"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

function signupRedirectUrl() {
  return process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ||
    `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback?next=/dashboard`
}

export async function resendConfirmation(formData: FormData) {
  const email = formData.get("email")
  if (typeof email !== "string" || !email.trim()) {
    redirect("/auth/login?confirmation=missing-email")
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim(),
    options: { emailRedirectTo: signupRedirectUrl() },
  })

  const status = error && error.status !== 422
    ? error.status === 429 ? "rate-limited" : "failed"
    : "requested"
  redirect(`/auth/login?confirmation=${status}`)
}

export async function signIn(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get("email") as string
  const password = formData.get("password") as string

  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return redirect(`/auth/login?error=${encodeURIComponent(error.message)}`)
  }

  return redirect("/dashboard")
}

export async function signUp(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const fullName = formData.get("full_name") as string
  const phone = formData.get("phone") as string
  const age = formData.get("age") as string

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: signupRedirectUrl(),
      data: {
        full_name: fullName,
        phone,
        age: parseInt(age, 10),
      },
    },
  })

  if (error) {
    return redirect(`/auth/sign-up?error=${encodeURIComponent(error.message)}`)
  }

  return redirect("/auth/sign-up-success")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  return redirect("/")
}
