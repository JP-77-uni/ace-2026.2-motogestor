import { ZodError } from 'zod'

const duplicatedField = {
  plate: 'esta placa',
  chassis: 'este chassi',
  email: 'este e-mail'
}

export function notFound(req, res) {
  res.status(404).json({ message: 'Endereço não encontrado' })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  if (error instanceof ZodError) {
    const errors = error.issues.map(issue => ({
      field: issue.path.join('.'),
      message: issue.message
    }))

    return res.status(400).json({
      message: errors[0]?.message || 'Verifique os campos informados',
      errors
    })
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Os dados enviados estão em formato inválido' })
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Os dados enviados são grandes demais' })
  }

  if (error.code === 11000) {
    const field = duplicatedField[Object.keys(error.keyPattern || {})[0]]

    return res.status(409).json({
      message: field
        ? `Já existe um cadastro com ${field}`
        : 'Já existe um registro com essa identificação'
    })
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Identificador inválido' })
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'Verifique os campos informados' })
  }

  console.error(error)

  res.status(500).json({
    message: 'Não foi possível concluir a operação. Tente novamente em instantes.'
  })
}
