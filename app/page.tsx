import { HeroSection } from "@/components/hero-section"
import { redirect } from "next/navigation"
import { isDemoEnabled } from "@/lib/demo-mode"

export default function HomePage() {
  if (isDemoEnabled()) redirect("/demo")
  return <HeroSection />
}
