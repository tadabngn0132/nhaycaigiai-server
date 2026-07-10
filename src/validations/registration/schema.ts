import { z } from 'zod'
import {
  MAX_NOTE_LENGTH,
  PHONE_PATTERN,
  VALID_CATEGORIES,
  VALID_PROGRAM_TYPES,
  VALID_TICKET_TYPES,
} from './constants.js'

const optionalText = z.string().trim().optional().default('')

export const registrationSchema = z.object({
  programSlug: z.string().trim().min(1, 'Vui long chon giai dau hoac workshop.'),
  programTitle: z.string().trim().min(1, 'Vui long chon giai dau hoac workshop.'),
  programType: z.enum(VALID_PROGRAM_TYPES, { message: 'Loai chuong trinh khong hop le.' }),
  ticketTypes: z
    .array(z.enum(VALID_TICKET_TYPES, { message: 'Loai ve khong hop le.' }))
    .min(1, 'Vui long chon it nhat mot loai ve.'),
  fullName: z.string().trim().min(2, 'Vui long nhap ho va ten.'),
  stageName: optionalText,
  dateOfBirth: z.string().trim().min(1, 'Vui long chon ngay sinh.'),
  phone: z.string().trim().regex(PHONE_PATTERN, 'So dien thoai chua dung dinh dang.'),
  email: z.string().trim().toLowerCase().pipe(z.email('Email chua dung dinh dang.')),
  socialLink: z.string().trim().refine(
    (value) => !value || z.url().safeParse(value).success,
    'Vui long nhap duong dan Instagram/Facebook hop le.',
  ).optional().default(''),
  city: z.string().trim().min(1, 'Vui long chon tinh/thanh pho.'),
  category: z.enum(VALID_CATEGORIES).optional(),
  danceStyle: optionalText,
  crewName: optionalText,
  experience: optionalText,
  note: z.string().trim().max(MAX_NOTE_LENGTH, 'Ghi chu toi da 500 ky tu.').optional().default(''),
  acceptedTerms: z.literal(true, { message: 'Ban can dong y voi dieu le cuoc thi.' }),
}).superRefine((data, context) => {
  const isCompetitor =
    data.programType === 'competition' && data.ticketTypes.includes('competitor')

  if (!isCompetitor) return

  const requiredFields = [
    ['stageName', 'Vui long nhap ten thi dau.'],
    ['crewName', 'Vui long nhap crew/nhom/studio.'],
    ['category', 'Vui long chon bang thi.'],
    ['danceStyle', 'Vui long chon the loai nhay.'],
    ['experience', 'Vui long chon kinh nghiem.'],
  ] as const

  requiredFields.forEach(([field, message]) => {
    if (!data[field]) context.addIssue({ code: 'custom', path: [field], message })
  })
})
