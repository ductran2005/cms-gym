import { z } from 'zod'

export const leadFormSchema = z.object({
  name: z
    .string()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự')
    .max(100, 'Họ tên không được quá 100 ký tự'),
  phone: z
    .string()
    .regex(/^(0|\+84)[3-9][0-9]{8}$/, 'Số điện thoại không hợp lệ (VD: 0901234567)'),
  email: z
    .string()
    .email('Email không hợp lệ')
    .optional()
    .or(z.literal('')),
  note: z
    .string()
    .max(500, 'Ghi chú không được quá 500 ký tự')
    .optional(),
})

export type LeadFormData = z.infer<typeof leadFormSchema>

export const memberSchema = z.object({
  name: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
  phone: z.string().regex(/^(0|\+84)[3-9][0-9]{8}$/, 'Số điện thoại không hợp lệ'),
  email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
  packageType: z.enum(['BLACK', 'ELITE', 'ESSENTIAL']),
  gender: z.enum(['Nam', 'Nữ', 'Khác']),
  expiredDate: z.string().min(1, 'Ngày hết hạn là bắt buộc'),
  notes: z.string().max(500).optional(),
})

export type MemberFormData = z.infer<typeof memberSchema>
