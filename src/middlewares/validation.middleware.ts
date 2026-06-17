import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

export const evaluateSchema = z.object({
  userId: z.string().min(1),
  notificationType: z.enum(['transactional_email', 'marketing_email', 'marketing_sms', 'transactional_sms', 'marketing_push']),
  channel: z.enum(['email', 'sms', 'messenger', 'push']),
  region: z.enum(['EU', 'US', 'CIS', 'ASIA']),
  datetime: z.string().datetime()
});

export const updatePreferencesSchema = z.object({
  channelsMap: z.record(z.boolean()).optional(),
  quietHours: z.object({
	start: z.string().regex(/^(\d|2[0-3]):([0-5]\d)$/),
	end: z.string().regex(/^(\d|2[0-3]):([0-5]\d)$/),
	timezone: z.string().min(1)
  }).optional()
});

export const validateBody = (schema: z.ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
	const result = await schema.safeParseAsync(req.body);
	if (!result.success) {
	  return res.status(400).json({
		error: "Validation failed",
		details: result.error.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
	  });
	}
	next();
  };
};
