"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { useFormStatus } from "react-dom"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"

import { resendConfirmation, signIn } from "@/app/auth/actions"
import { CarFront, Loader2 } from "lucide-react"

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
      disabled={pending || !supabaseConfigured}
    >
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : null}

      Sign In
    </Button>
  )
}

const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
)

const confirmationMessages = {
  requested: "If your account needs confirmation, check your inbox for a new link.",
  "missing-email": "Enter the email you used to sign up.",
  "rate-limited": "Too many requests. Wait a minute before trying again.",
  failed: "We could not request a new confirmation link. Try again later.",
}





function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const error = searchParams.get("error")
  const confirmation = searchParams.get("confirmation")
  const confirmationMessage = confirmationMessages[confirmation as keyof typeof confirmationMessages]

  return (
    <div className="flex min-h-screen items-center justify-center bg-foreground px-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute bottom-20 -left-20 h-60 w-60 rounded-full bg-accent/20 blur-3xl" />
      </div>

      <Card className="relative z-10 w-full max-w-md border-background/10 bg-background shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary">
            <CarFront className="h-6 w-6 text-primary-foreground" />
          </div>

          <CardTitle className="text-2xl font-bold text-card-foreground">
            Welcome Back
          </CardTitle>

          <CardDescription>
            Sign in to your Driver Skill Assessment account
          </CardDescription>
        </CardHeader>

        <CardContent>
          {process.env.NODE_ENV === "development" && (
            <Button asChild className="mb-4 w-full">
              <Link href="/demo">Enter demo without signing in</Link>
            </Button>
          )}
          {!supabaseConfigured && (
            <p role="status" className="mb-4 rounded-lg border p-3 text-sm text-muted-foreground">
              Sign-in will be available once this local preview is connected to Supabase.
            </p>
          )}
          {error && (
            <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}



<div className="absolute top-4 left-4">
  <Button
    type="button"
    variant="outline"
    className="text-sm transition-colors hover:bg-blue-600 hover:text-white hover:border-blue-600"
    onClick={() => router.push("/")}
  >
    ← Back
  </Button>
</div>

          <form action={signIn} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email" className="text-card-foreground">
                Email
              </Label>

              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password" className="text-card-foreground">
                Password
              </Label>

              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Your password"
                required
              />
            </div>

            {/* FORGOT PASSWORD */}
            <div className="flex items-center justify-end">
              <Link
                href="/auth/forgot-password"
                className="text-sm font-medium text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <SubmitButton />
          </form>

          {supabaseConfigured && (
            <details className="mt-4 text-sm" open={Boolean(confirmationMessage) || error === "Email not confirmed"}>
              <summary className="cursor-pointer font-medium text-primary">Resend confirmation email</summary>
              {confirmationMessage && <p role="status" className="mt-2">{confirmationMessage}</p>}
              <form action={resendConfirmation} className="mt-3 flex flex-col gap-2">
                <Label htmlFor="confirmation-email">Account email</Label>
                <Input id="confirmation-email" name="email" type="email" autoComplete="email" required />
                <Button type="submit" variant="outline">Send new link</Button>
              </form>
            </details>
          )}

          <p className="mt-4 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link
              href="/auth/sign-up"
              className="font-medium text-primary hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
