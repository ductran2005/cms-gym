'use client'

import { useState } from 'react'
import { trackFormSubmit } from '@/lib/analytics'
import type { LeadFormData } from '@/lib/validations'

interface UseFormSubmitOptions {
  formName: string
  onSuccess?: () => void
  onError?: (error: string) => void
}

interface UseFormSubmitReturn {
  isSubmitting: boolean
  isSuccess: boolean
  error: string | null
  submit: (data: LeadFormData) => Promise<void>
  reset: () => void
}

export function useFormSubmit({
  formName,
  onSuccess,
  onError,
}: UseFormSubmitOptions): UseFormSubmitReturn {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (data: LeadFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, formName }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body?.message ?? 'Đã có lỗi xảy ra, vui lòng thử lại.')
      }

      setIsSuccess(true)
      trackFormSubmit(formName, true)
      onSuccess?.()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Đã có lỗi xảy ra.'
      setError(message)
      trackFormSubmit(formName, false)
      onError?.(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const reset = () => {
    setIsSuccess(false)
    setError(null)
  }

  return { isSubmitting, isSuccess, error, submit, reset }
}
