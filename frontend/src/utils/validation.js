/**
 * Shared frontend validation utilities.
 * Rules here mirror the backend model constraints and password policies.
 */

export const LIMITS = {
  FIRST_NAME_MAX: 24,
  LAST_NAME_MAX: 24,
  ENTERPRISE_NAME_MAX: 24,
  WORKSPACE_NAME_MAX: 50,
  PROJECT_NAME_MAX: 50,
  TASK_NAME_MAX: 50,
  TASK_COMMENT_MAX: 500,
  PASSWORD_MIN: 8,
  FILE_MAX_MB: 20,
  PROFILE_PICTURE_MAX_MB: 5,
}

export const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'text/plain',
  'application/zip',
]

export const ALLOWED_FILE_EXTENSIONS = '.pdf,.png,.jpeg,.jpg,.txt,.zip'

const SPECIAL_CHARS = "!@#$%^&*()-_+=<>?/.,;:'\"[]{}|\\`~"

export function validateEmail(email) {
  const trimmed = (email || '').trim()
  if (!trimmed) return 'Email is required'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Invalid email format'
  return null
}

export function validatePassword(password) {
  const errors = []
  if (!password) {
    errors.push('Password is required')
    return errors
  }
  if (password.length < LIMITS.PASSWORD_MIN)
    errors.push('Password must be at least 8 characters')
  if (!/[A-Z]/.test(password))
    errors.push('Must include an uppercase letter')
  if (!/[a-z]/.test(password))
    errors.push('Must include a lowercase letter')
  if (!/[0-9]/.test(password))
    errors.push('Must include a number')
  if (![...password].some(c => SPECIAL_CHARS.includes(c)))
    errors.push('Must include a special character')
  return errors.length ? errors : null
}

export function validatePasswordMatch(password, confirm) {
  if (password !== confirm) return 'Passwords do not match'
  return null
}

export function validateName(value, label, maxLength) {
  const trimmed = (value || '').trim()
  if (!trimmed) return `${label} is required`
  if (trimmed.length > maxLength) return `${label} must be ${maxLength} characters or less`
  return null
}

// Local (not UTC) today as YYYY-MM-DD, suitable for <input type="date"> min and comparisons.
export function todayISO() {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

// Blocks due dates on or before yesterday (i.e. earliest allowed is today).
export function validateDueDate(value, label = 'Due date') {
  if (!value) return null
  if (value < todayISO()) return `${label} cannot be in the past`
  return null
}

export function validateFileSize(file, maxMB = LIMITS.FILE_MAX_MB) {
  if (!file) return 'Please select a file'
  const maxBytes = maxMB * 1024 * 1024
  if (file.size > maxBytes) return `File must be under ${maxMB}MB`
  return null
}

export function validateFileType(file) {
  if (!file) return null
  if (!ALLOWED_FILE_TYPES.includes(file.type))
    return 'Unsupported file type. Allowed: PDF, PNG, JPEG, TXT, ZIP'
  return null
}

export function validateProfilePictureType(file) {
  if (!file) return null
  const allowedTypes = [
    'image/png',
    'image/jpeg',
  ]
  if (!allowedTypes.includes(file.type)) {
    return 'Only PNG and JPEG images are allowed'
  }
  return null
}