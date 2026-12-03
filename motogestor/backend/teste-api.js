import 'dotenv/config'

const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: process.env.ADMIN_EMAIL.trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD
  })
})

const data = await response.json()

console.log('Status HTTP:', response.status)
console.log('Resposta:', {
  message: data.message,
  user: data.user,
  tokenRecebido: Boolean(data.token)
})
