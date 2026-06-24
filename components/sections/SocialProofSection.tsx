import { cn } from '@/lib/utils'

interface Testimonial {
  name: string
  role: string
  text: string
}

interface SocialProofSectionProps {
  headline: string
  testimonials: Testimonial[]
  className?: string
}

export function SocialProofSection({
  headline,
  testimonials,
  className,
}: SocialProofSectionProps) {
  return (
    <section className={cn('py-20 px-4 bg-brand-bg border-b border-white/5 text-brand-text', className)}>
      <div className='max-w-4xl mx-auto'>
        <h2 className='font-bebas text-4xl tracking-wide text-center text-brand-text mb-12'>{headline}</h2>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
          {testimonials.map((t, idx) => (
            <div key={idx} className='bg-brand-card border border-white/5 p-6 rounded-xs space-y-4'>
              <p className='text-sm text-brand-muted italic leading-relaxed'>"{t.text}"</p>
              <div className='border-t border-white/5 pt-4 flex justify-between items-center text-xs'>
                <strong className='text-brand-text'>{t.name}</strong>
                <span className='text-brand-red font-mono'>{t.role}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default SocialProofSection;
