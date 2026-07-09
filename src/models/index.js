import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const dataDir = path.join(__dirname, '..', '..', 'data')
const registrationsFile = path.join(dataDir, 'registrations.json')

async function ensureStorage() {
  await fs.mkdir(dataDir, { recursive: true })

  try {
    await fs.access(registrationsFile)
  } catch {
    await fs.writeFile(registrationsFile, '[]\n', 'utf8')
  }
}

async function readRegistrations() {
  await ensureStorage()
  const raw = await fs.readFile(registrationsFile, 'utf8')
  return JSON.parse(raw || '[]')
}

async function writeRegistrations(registrations) {
  await ensureStorage()
  await fs.writeFile(registrationsFile, `${JSON.stringify(registrations, null, 2)}\n`, 'utf8')
}

export async function createRegistration(registration) {
  const registrations = await readRegistrations()
  registrations.push(registration)
  await writeRegistrations(registrations)
  return registration
}

export async function findRegistrationByCode(registrationCode) {
  const registrations = await readRegistrations()
  return registrations.find((registration) => registration.registrationCode === registrationCode) || null
}

export async function listRegistrations() {
  return readRegistrations()
}
