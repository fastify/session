'use strict'

const Fastify = require('fastify')
const fastifySession = require('..')
const fastifyCookie = require('@fastify/cookie')
const { createClient } = require('redis')
const { createAtomicRedisStore } = require('./atomicRedisStore')

async function main () {
  const redisClient = createClient()
  await redisClient.connect()

  const store = await createAtomicRedisStore({ client: redisClient })

  const fastify = Fastify()

  fastify.register(fastifyCookie, {})
  fastify.register(fastifySession, {
    secret: 'cNaoPYAwF60HZJzkcNaoPYAwF60HZJzk',
    cookie: { secure: false },
    store
  })

  fastify.get('/', (request, reply) => {
    reply
      .send(request.cookies.sessionId)
  })

  const response = await fastify.inject('/')
  console.log(`\n\nautocannon -p 10 -H "Cookie=${decodeURIComponent(response.headers['set-cookie'])}" http://127.0.0.1:3000`)

  await fastify.listen({ port: 3000 })
}

main().catch(error => {
  console.error(error)
  process.exit(1)
})
