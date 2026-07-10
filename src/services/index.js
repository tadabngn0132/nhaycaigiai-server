import crypto from 'node:crypto'
import config from '../configs/index.js'
import prisma from '../configs/prisma.js'
import { normalizeDatabaseError } from '../utils/databaseError.js'
import { validateRegistration } from '../validations/registration/index.js'
import { sendRegistrationConfirmation } from './mail.js'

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

const PROGRAM_TYPE_TO_DB = {
  competition: 'COMPETITION',
  workshop: 'WORKSHOP',
}
const TICKET_TYPE_TO_DB = {
  competitor: 'COMPETITOR',
  audience: 'AUDIENCE',
}
const CATEGORY_TO_DB = {
  solo: 'SOLO',
  duo: 'DUO',
  team: 'TEAM',
}

const getTicketTotal = (ticketTypes) =>
  TICKETS
    .filter((ticket) => ticketTypes.includes(ticket.value))
    .reduce((sum, ticket) => sum + ticket.priceValue, 0)

const getTicketSummary = (ticketTypes) =>
  TICKETS
    .filter((ticket) => ticketTypes.includes(ticket.value))
    .map((ticket) => ticket.title)
    .join(' + ')

const createRegistrationCode = () => {
  const timestamp = Date.now().toString().slice(-6)
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase()
  return `NCG30-${timestamp}-${suffix}`
}

export const createRegistration = async (input) => {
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

  try {
    await prisma.registration.create({
      data: {
        ...data,
        programType: PROGRAM_TYPE_TO_DB[data.programType],
        ticketTypes: data.ticketTypes.map((ticketType) => TICKET_TYPE_TO_DB[ticketType]),
        dateOfBirth: new Date(`${data.dateOfBirth}T00:00:00.000Z`),
        stageName: data.stageName || null,
        socialLink: data.socialLink || null,
        category: CATEGORY_TO_DB[data.category] || null,
        danceStyle: data.danceStyle || null,
        crewName: data.crewName || null,
        experience: data.experience || null,
        note: data.note || null,
        registrationCode,
        amount,
        transferContent: response.transferContent,
        ticketSummary: response.ticketSummary,
        status: amount > 0 ? 'PENDING_PAYMENT' : 'REGISTERED',
      },
    })
  } catch (error) {
    throw normalizeDatabaseError(error)
  }

  await sendRegistrationConfirmation(response)
  return response
}

export const getRegistration = async (registrationCode) => {
  let registration

  try {
    registration = await prisma.registration.findUnique({
      where: { registrationCode },
    })
  } catch (error) {
    throw normalizeDatabaseError(error)
  }

  if (!registration) {
    const error = new Error('Khong tim thay dang ky.')
    error.statusCode = 404
    throw error
  }

  return registration
}

export const listRegistrations = async () => {
  try {
    return await prisma.registration.findMany({ orderBy: { createdAt: 'desc' } })
  } catch (error) {
    throw normalizeDatabaseError(error)
  }
}
