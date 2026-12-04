const required = ['MONGODB_URI', 'JWT_SECRET', 'FRONTEND_URL']

export function validateEnv(env = process.env) {
  const missing = required.filter(key => !String(env[key] || '').trim())

  if (missing.length > 0) {
    throw new Error(
      `Faltam variáveis no arquivo .env: ${missing.join(', ')}. ` +
      'Use o arquivo .env.example como modelo.'
    )
  }

  if (env.JWT_SECRET.length < 32 || env.JWT_SECRET.includes('COLOQUE_UMA_CHAVE')) {
    throw new Error(
      'JWT_SECRET precisa ser uma chave própria com pelo menos 32 caracteres. ' +
      "Gere uma com: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\""
    )
  }

  if (env.PORT && !Number.isInteger(Number(env.PORT))) {
    throw new Error('PORT precisa ser um número, por exemplo 5000.')
  }
}

export function parseOrigins(value = '') {
  return String(value)
    .split(',')
    .map(item => item.trim().replace(/\/$/, ''))
    .filter(Boolean)
}

export function validateAdminEnv(env = process.env) {
  const email = String(env.ADMIN_EMAIL || '').trim()
  const password = String(env.ADMIN_PASSWORD || '')

  if (!String(env.ADMIN_NAME || '').trim() || !email || !password) {
    throw new Error(
      'Ainda não existe nenhum usuário. Defina ADMIN_NAME, ADMIN_EMAIL e ' +
      'ADMIN_PASSWORD no arquivo .env para criar o administrador.'
    )
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error('ADMIN_EMAIL não parece um e-mail válido.')
  }

  if (password.length < 8 || password.startsWith('ALTERE_PARA')) {
    throw new Error(
      'ADMIN_PASSWORD precisa ter pelo menos 8 caracteres e não pode ser a senha de exemplo.'
    )
  }
}
