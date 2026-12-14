import { checkJwt } from './auth.js';

export async function getProductsHandler(request, reply) {
  const params = new URLSearchParams(request.query);
  const url = `${process.env.API_URL}/api/products?${params}`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      reply.status(502);
      return { error: ' API returned error' };
    }

    return await response.json();
  } catch (error) {
    reply.status(502);
    return { error: 'API unavailable' };
  }
}

export async function productsRoutes(fastify) {
  fastify.addHook('onRequest', checkJwt);
  fastify.get('/products', getProductsHandler);
}
