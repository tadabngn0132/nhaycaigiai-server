import crypto from 'crypto'
import config from '../configs/index.js'
import {
  createRegistration as saveRegistration,
  findRegistrationByCode,
  listRegistrations,
} from '../models/index.js'

const TICKETS = [
  {
    value: 'competitor',
    title: 'Ve nguoi dau',
    priceValue: 299000,
  },
  {
    value: 'audience',
    title: 'Ve nguoi xem',
    priceValue: 0,
  },
]

const VALID_PROGRAM_TYPES = ['competition', 'workshop']
const VALID_TICKET_TYPES = TICKETS.map((ticket) => ticket.value)
const VALID_CATEGORIES = ['solo', 'duo', 'team']

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function isValidUrl(value) {
  if (!value) return true

  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol)
  } catch {
    return false
  }
}

function getTicketTotal(ticketTypes) {
  return TICKETS
    .filter((ticket) => ticketTypes.includes(ticket.value))
    .reduce((sum, ticket) => sum + ticket.priceValue, 0)
}

function getTicketSummary(ticketTypes) {
  return TICKETS
    .filter((ticket) => ticketTypes.includes(ticket.value))
    .map((ticket) => ticket.title)
    .join(' + ')
}

function validateRegistration(input) {
  const errors = {}
  const data = {
    programSlug: normalizeString(input.programSlug),
    programTitle: normalizeString(input.programTitle),
    programType: input.programType,
    ticketTypes: Array.isArray(input.ticketTypes) ? input.ticketTypes : [],
    fullName: normalizeString(input.fullName),
    stageName: normalizeString(input.stageName),
    dateOfBirth: normalizeString(input.dateOfBirth),
    phone: normalizeString(input.phone),
    email: normalizeString(input.email).toLowerCase(),
    socialLink: normalizeString(input.socialLink),
    city: normalizeString(input.city),
    category: input.category,
    danceStyle: normalizeString(input.danceStyle),
    crewName: normalizeString(input.crewName),
    experience: normalizeString(input.experience),
    note: normalizeString(input.note),
    acceptedTerms: input.acceptedTerms,
  }

  if (!data.programSlug) errors.programSlug = 'Vui long chon giai dau hoac workshop.'
  if (!data.programTitle) errors.programTitle = 'Vui long chon giai dau hoac workshop.'
  if (!VALID_PROGRAM_TYPES.includes(data.programType)) errors.programType = 'Loai chuong trinh khong hop le.'
  if (!data.ticketTypes.length) errors.ticketTypes = 'Vui long chon it nhat mot loai ve.'
  if (data.ticketTypes.some((ticketType) => !VALID_TICKET_TYPES.includes(ticketType))) {
    errors.ticketTypes = 'Loai ve khong hop le.'
  }
  if (data.fullName.length < 2) errors.fullName = 'Vui long nhap ho va ten.'
  if (!data.dateOfBirth) errors.dateOfBirth = 'Vui long chon ngay sinh.'
  if (!/^(0|\+84)[0-9]{9}$/.test(data.phone)) errors.phone = 'So dien thoai chua dung dinh dang.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Email chua dung dinh dang.'
  if (!isValidUrl(data.socialLink)) errors.socialLink = 'Vui long nhap duong dan Instagram/Facebook hop le.'
  if (!data.city) errors.city = 'Vui long chon tinh/thanh pho.'
  if (data.note.length > 500) errors.note = 'Ghi chu toi da 500 ky tu.'
  if (data.acceptedTerms !== true) errors.acceptedTerms = 'Ban can dong y voi dieu le cuoc thi.'

  const isCompetitor = data.programType === 'competition' && data.ticketTypes.includes('competitor')
  if (isCompetitor) {
    if (!data.stageName) errors.stageName = 'Vui long nhap ten thi dau.'
    if (!data.crewName) errors.crewName = 'Vui long nhap crew/nhom/studio.'
    if (!VALID_CATEGORIES.includes(data.category)) errors.category = 'Vui long chon bang thi.'
    if (!data.danceStyle) errors.danceStyle = 'Vui long chon the loai nhay.'
    if (!data.experience) errors.experience = 'Vui long chon kinh nghiem.'
  }

  if (Object.keys(errors).length) {
    const error = new Error('Du lieu dang ky khong hop le.')
    error.statusCode = 400
    error.details = errors
    throw error
  }

  return data
}

function createRegistrationCode() {
  const timestamp = Date.now().toString().slice(-6)
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase()
  return `NCG30-${timestamp}-${suffix}`
}

export async function createRegistration(input) {
  const data = validateRegistration(input)
  const registrationCode = createRegistrationCode()
  const amount = getTicketTotal(data.ticketTypes)
  const response = {
    registrationCode,
    amount,
    transferContent: `${registrationCode} ${data.fullName}`.toUpperCase(),
    bankInfo: config.bankInfo,
    ticketSummary: getTicketSummary(data.ticketTypes),
    programTitle: data.programTitle,
    programType: data.programType,
    email: data.email,
    fullName: data.fullName,
  }

  const registration = {
    ...data,
    ...response,
    status: amount > 0 ? 'pending_payment' : 'registered',
    createdAt: new Date().toISOString(),
  }

  await saveRegistration(registration)
  return response
}

export async function getRegistration(registrationCode) {
  const registration = await findRegistrationByCode(registrationCode)

  if (!registration) {
    const error = new Error('Khong tim thay dang ky.')
    error.statusCode = 404
    throw error
  }

  return registration
}

export { listRegistrations }
