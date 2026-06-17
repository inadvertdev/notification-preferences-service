import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function idempotencyMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.method === 'GET') return next();

  const key = req.header('X-Idempotency-Key');
  if (!key) return next();

  try {
	const cachedResponse = await prisma.idempotencyKey.findUnique({ where: { key } });
	
	if (cachedResponse) {
	  return res.status(cachedResponse.statusCode).json(cachedResponse.responseBody);
	}

	const originalJson = res.json;
	res.json = function (body) {
	  prisma.idempotencyKey.create({
		data: {
		  key,
		  statusCode: res.statusCode,
		  responseBody: body as any
		}
	  }).catch(err => console.error('Idempotency saving error', err));

	  return originalJson.call(this, body);
	};

	next();
  } catch (error) {
	next(error);
  }
}
