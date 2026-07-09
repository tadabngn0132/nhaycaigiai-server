import {
  createRegistration as createRegistrationService,
  getRegistration as getRegistrationService,
  listRegistrations as listRegistrationsService,
} from '../services/index.js'
import { sendSuccess } from '../utils/index.js'

export async function createRegistration(req, res) {
  const registration = await createRegistrationService(req.body)
  return sendSuccess(res, registration, 201)
}

export async function getRegistration(req, res) {
  const registration = await getRegistrationService(req.params.registrationCode)
  return sendSuccess(res, registration)
}

export async function listRegistrations(req, res) {
  const registrations = await listRegistrationsService()
  return sendSuccess(res, registrations)
}
