import { cn } from '@/lib/utils'

interface CTAFooterSectionProps {
  headline: string
  subheadline?: string
  ctaText: string
  ctaHref: string
  className?: string
}

export function CTAFooterSection({
  headline,
  subheadline,
  ctaText,
  ctaHref,
  className,
}: CTAFooterSectionProps) {
  return (
    <section className={cn('py-20 px-4 bg-brand-surface text-brand-text text-center', className)}>
      <div className='max-w-4xl mx-auto space-y-6'>
        <h2 className='font-bebas text-4xl md:text-5xl tracking-wide text-brand-text'>{headline}</h2>
        {subheadline && (
          <p className='text-sm text-brand-muted max-w-xl mx-auto leading-relaxed'>{subheadline}</p>
        )}
        <div className='pt-4'>
          <a 
            href={ctaHref} 
            className='inline-block px-8 py-4 bg-brand-red hover:bg-brand-red-dark text-white font-bold text-xs uppercase tracking-wider transition-colors duration-300'
          >
            {ctaText}
          </a>
        </div>
      </div>
    </section>
  )
}

export default CTAFooterSection;
