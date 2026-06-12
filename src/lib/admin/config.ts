export const ADMIN_EMAIL = "info.tagdesigns@gmail.com"
export const ADMIN_NAME = "Ger'Quia Abner"

export function isAdminEmail(email?: string | null) {
  return email?.toLowerCase() === ADMIN_EMAIL
}
