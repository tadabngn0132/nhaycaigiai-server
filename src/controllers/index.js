import {
  createRegistration as createRegistrationService,
  getRegistration as getRegistrationService,
  listRegistrations as listRegistrationsService,
} from '../services/index.js'
import { sendSuccess } from '../utils/index.js'

export const createRegistration = async (req, res) => {
  const registration = await createRegistrationService(req.body)
  return sendSuccess(res, registration, 201)
}

export const getRegistration = async (req, res) => {
  const registration = await getRegistrationService(req.params.registrationCode)
  return sendSuccess(res, registration)
}

export const listRegistrations = async (req, res) => {
  const registrations = await listRegistrationsService()
  return sendSuccess(res, registrations)
}
