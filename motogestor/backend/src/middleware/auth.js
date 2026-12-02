import jwt from 'jsonwebtoken'

export function authenticate(req, res, next) {
  const authorization = req.headers.authorization

  if (!authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Autenticação necessária' })
  }

  try {
    const token = authorization.split(' ')[1]
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ message: 'Sessão inválida ou expirada' })
  }
}