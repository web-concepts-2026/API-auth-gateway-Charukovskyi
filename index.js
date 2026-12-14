import 'dotenv/config';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'node:path';
import { productsRoutes } from './products.js';
import { authRoutes } from './auth.js';

const fastify = Fastify({logger: true});

fastify.register(fastifyStatic, {
  root: path.join(process.cwd(), 'public')
});

fastify.register(authRoutes);
fastify.register(productsRoutes, { prefix: '/api' });
fastify.listen({ port: process.env.PORT }, function (err, address) {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
});
