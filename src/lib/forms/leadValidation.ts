export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function asCleanString(value: unknown, maxLength = 1000) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : ""
}

export function asOptionalString(value: unknown, maxLength = 1000) {
  const cleaned = asCleanString(value, maxLength)
  return cleaned.length > 0 ? cleaned : null
}

export function validateEmail(email: string) {
  return EMAIL_PATTERN.test(email.trim().toLowerCase())
}

export function normalizeEmail(value: unknown) {
  return asCleanString(value, 254).toLowerCase()
}
