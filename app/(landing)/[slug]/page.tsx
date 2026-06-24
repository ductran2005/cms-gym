import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HeroSection } from '@/components/sections/HeroSection'
import { BenefitsSection } from '@/components/sections/BenefitsSection'
import { SocialProofSection } from '@/components/sections/SocialProofSection'
import { PricingSection } from '@/components/sections/PricingSection'
import { FAQSection } from '@/components/sections/FAQSection'
import { CTAFooterSection } from '@/components/sections/CTAFooterSection'
import { LeadForm } from '@/components/forms/LeadForm'
import { getLandingPageContent } from '@/lib/content'

// ── SEO Metadata (BẮT BUỘC) ──────────────────────────────────
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const content = await getLandingPageContent(params.slug)
  if (!content) return {}
  return {
    title: content.seoTitle,
    description: content.seoDescription,
    openGraph: {
      title: content.seoTitle,
      description: content.seoDescription,
      images: [{ url: `/og/${params.slug}.png` }],
    },
  }
}

// ── Page Component ────────────────────────────────────────────
export default async function LandingPage({ params }: { params: { slug: string } }) {
  const content = await getLandingPageContent(params.slug)
  if (!content) notFound()
  return (
    <main className="min-h-screen bg-brand-bg text-brand-text">
      <HeroSection {...content.hero} />
      <BenefitsSection {...content.benefits} />
      <SocialProofSection {...content.socialProof} />
      <LeadForm campaignName={content.campaignName} />
      <PricingSection {...content.pricing} />
      <FAQSection items={content.faq} />
      <CTAFooterSection {...content.cta} />
    </main>
  )
}
