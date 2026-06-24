import { cn } from '@/lib/utils'

interface BenefitsSectionProps {
  title: string
  items: string[]
  className?: string
}

export function BenefitsSection({
  title,
  items,
  className,
}: BenefitsSectionProps) {
  return (
    <section className={cn('py-20 px-4 bg-brand-surface border-b border-white/5 text-brand-text', className)}>
      <div className='max-w-4xl mx-auto'>
        <h2 className='font-bebas text-4xl tracking-wide text-center text-brand-text mb-12'>{title}</h2>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
          {items.map((benefit, idx) => (
            <div key={idx} className='bg-brand-card p-6 border border-white/5 rounded-xs hover:border-brand-red/30 transition-all'>
              <div className='w-8 h-8 rounded-full bg-brand-red/10 border border-brand-red/20 text-brand-red flex items-center justify-center font-bold mb-4'>
                {idx + 1}
              </div>
              <p className='text-sm text-brand-muted leading-relaxed'>{benefit}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default BenefitsSection;
