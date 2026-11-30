import { HeroSection } from "@/components/hero-section"
import { redirect } from "next/navigation"

export default function HomePage() {
  if (process.env.NODE_ENV === "development") redirect("/demo")
  return <HeroSection />
}
