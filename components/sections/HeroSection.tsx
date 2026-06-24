import { cn } from '@/lib/utils'

interface HeroSectionProps {
  headline: string
  subheadline?: string
  ctaText: string
  ctaHref: string
  className?: string
}

export function HeroSection({
  headline,
  subheadline,
  ctaText,
  ctaHref,
  className,
}: HeroSectionProps) {
  return (
    <section className={cn('py-20 px-4 bg-brand-bg border-b border-white/5 text-brand-text', className)}>
      <div className='max-w-5xl mx-auto text-center space-y-6'>
        <h1 className='text-5xl md:text-7xl font-bebas tracking-wide text-brand-text'>{headline}</h1>
        {subheadline && (
          <p className='text-lg md:text-xl text-brand-muted max-w-2xl mx-auto font-light leading-relaxed'>{subheadline}</p>
        )}
        <a 
          href={ctaHref} 
          className='inline-block px-8 py-4 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase tracking-wider transition-colors duration-300'
        >
          {ctaText}
        </a>
      </div>
    </section>
  )
}

export default HeroSection;
