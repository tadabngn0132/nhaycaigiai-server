import {
  createRegistration as createRegistrationService,
  getRegistration as getRegistrationService,
  listRegistrations as listRegistrationsService,
} from '../services/index.js'
import { sendSuccess } from '../utils/index.js'
import type { Request, Response } from 'express'

export const createRegistration = async (req: Request, res: Response) => {
  const registration = await createRegistrationService(req.body)
  return sendSuccess(res, registration, 201)
}

export const getRegistration = async (req: Request<{ registrationCode: string }>, res: Response) => {
  const registration = await getRegistrationService(req.params.registrationCode)
  return sendSuccess(res, registration)
}

export const listRegistrations = async (_req: Request, res: Response) => {
  const registrations = await listRegistrationsService()
  return sendSuccess(res, registrations)
}
