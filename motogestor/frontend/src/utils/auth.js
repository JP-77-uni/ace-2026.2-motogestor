const TOKEN_KEY = 'motogestor_token'
const USER_KEY = 'motogestor_user'
const NOTICE_KEY = 'motogestor_notice'

export function saveSession(token, user) {
  sessionStorage.setItem(TOKEN_KEY, token)
  sessionStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(USER_KEY)
}

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function getUser() {
  try {
    return JSON.parse(sessionStorage.getItem(USER_KEY)) || { name: 'Administrador' }
  } catch {
    return { name: 'Administrador' }
  }
}

export function isLoggedIn() {
  const token = getToken()
  if (!token) return false

  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(payload))
    return !exp || exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export function setNotice(message) {
  sessionStorage.setItem(NOTICE_KEY, message)
}

export function takeNotice() {
  const message = sessionStorage.getItem(NOTICE_KEY)
  sessionStorage.removeItem(NOTICE_KEY)
  return message
}
