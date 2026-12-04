export function getErrorMessage(error, fallback = 'Não foi possível concluir a operação.') {
  if (!error.response) {
    return error.code === 'ECONNABORTED'
      ? 'O servidor demorou para responder. Tente de novo.'
      : 'Sem conexão com o servidor. Confira se o sistema está ligado e tente de novo.'
  }

  const { status, data } = error.response

  if (data?.message) return data.message
  if (status === 429) return 'Muitas tentativas em pouco tempo. Aguarde um instante.'
  if (status >= 500) return 'O servidor teve um problema. Tente de novo em instantes.'

  return fallback
}
