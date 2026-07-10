import express from 'express'
import {
  createRegistration,
  getRegistration,
  listRegistrations,
} from '../controllers/index.js'
import { asyncHandler } from '../utils/index.js'

const router = express.Router()

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

router.post('/registrations', asyncHandler(createRegistration))
router.get('/registrations', asyncHandler(listRegistrations))
router.get('/registrations/:registrationCode', asyncHandler(getRegistration))

export default router
