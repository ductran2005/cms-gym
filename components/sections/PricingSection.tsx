import { cn } from '@/lib/utils'

interface PricingPlan {
  name: string
  price: string
  desc: string
}

interface PricingSectionProps {
  title: string
  plans: PricingPlan[]
  className?: string
}

export function PricingSection({
  title,
  plans,
  className,
}: PricingSectionProps) {
  return (
    <section className={cn('py-20 px-4 bg-brand-surface border-b border-white/5 text-brand-text', className)}>
      <div className='max-w-4xl mx-auto'>
        <h2 className='font-bebas text-4xl tracking-wide text-center text-brand-text mb-12'>{title}</h2>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-8'>
          {plans.map((p, idx) => (
            <div key={idx} className='bg-brand-card p-8 border border-white/5 rounded-sm flex flex-col justify-between hover:border-brand-red/30 transition-all'>
              <div>
                <h3 className='font-bebas text-3xl text-brand-text mb-2'>{p.name}</h3>
                <p className='text-xs text-brand-muted mb-6'>{p.desc}</p>
                <div className='font-mono text-2xl font-black text-brand-red mb-6'>{p.price}</div>
              </div>
              <a 
                href='#lead-form'
                className='w-full py-2.5 bg-zinc-900 border border-white/10 hover:border-brand-red hover:bg-brand-red hover:text-white text-center font-bold text-xs uppercase tracking-wider transition-all block rounded-xs'
              >
                Chọn Gói Tập
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default PricingSection;
