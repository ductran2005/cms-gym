import { cn } from '@/lib/utils'

interface FAQItem {
  q: string
  a: string
}

interface FAQSectionProps {
  items: FAQItem[]
  className?: string
}

export function FAQSection({
  items,
  className,
}: FAQSectionProps) {
  return (
    <section className={cn('py-20 px-4 bg-brand-bg border-b border-white/5 text-brand-text', className)}>
      <div className='max-w-3xl mx-auto'>
        <h2 className='font-bebas text-4xl tracking-wide text-center text-brand-text mb-12'>Câu Hỏi Thường Gặp</h2>
        <div className='space-y-6'>
          {items.map((item, idx) => (
            <div key={idx} className='bg-brand-card p-6 border border-white/5 rounded-xs space-y-2'>
              <h4 className='text-sm font-semibold text-brand-text font-sans'>{item.q}</h4>
              <p className='text-xs text-brand-muted leading-relaxed font-sans'>{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FAQSection;
