import { Navbar } from "@/components/Navbar"
import { HeroSlider } from "@/components/HeroSlider"
import { ProductBentoGrid } from "@/components/ProductBentoGrid"
import { FreshFinds } from "@/components/FreshFinds"
import { Footer } from "@/components/Footer"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function Home() {
  return (
    <main className="min-h-screen bg-background overflow-hidden flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-background relative">
        <HeroSlider />
      </section>

      <FreshFinds />

      <Footer />
    </main>
  )
}