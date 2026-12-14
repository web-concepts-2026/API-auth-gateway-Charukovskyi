import jwt from 'jsonwebtoken';

const loginSchema = {
  body: {
    type: 'object',
    properties: {
      login: {
        type: 'string'
      },
      password: {
        type: 'string'
      }
    },
    required: ['login', 'password']
  }
};

export function loginHandler(request, reply) {
  const { login, password } = request.body;

  if (login !== process.env.AUTH_LOGIN) {
    reply.status(401);
    return { error: 'user not exist' };
  }
  if (password !== process.env.AUTH_PASSWORD) {
    reply.status(401);
    return { error: 'wrong password' };
  }

  const token = jwt.sign({ login: login }, process.env.JWT_SECRET, { expiresIn: '15m' });
  return { token };
}

export async function authRoutes(fastify) {
  fastify.post('/auth', { schema: loginSchema }, loginHandler);
}

export function checkJwt(request, reply, next) {
  const token = extractToken(request);

  if (!token) {
    reply.status(401).send({ error: 'no token' });
    return;
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    reply.status(401).send({ error: error.message });
    return;
  }
  next();
}

function extractToken(request) {
  const authHeader = request.headers.authorization;
  if (!authHeader) {
    return null;
  }
  
  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer') {
    return null;
  }
  return token ?? null;
}
