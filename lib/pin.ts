import { createHash } from 'crypto'

export function hashPin(pin: string): string {
  const salt = process.env.DRIVER_SESSION_SECRET || 'adams-fleet-2026'
  return createHash('sha256').update(pin + salt).digest('hex')
}

export function verifyPin(pin: string, hash: string): boolean {
  return hashPin(pin) === hash
}
