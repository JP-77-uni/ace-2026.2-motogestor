import mongoose from 'mongoose'

export async function connectDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000
    })
  } catch (error) {
    throw new Error(
      `Não foi possível conectar ao MongoDB (${error.name}). ` +
      'Confira se o Docker Desktop está aberto, se o contêiner está rodando ' +
      '(docker start motogestor-mongo) e se o MONGODB_URI do .env está correto.'
    )
  }

  console.log('MongoDB conectado')
}
