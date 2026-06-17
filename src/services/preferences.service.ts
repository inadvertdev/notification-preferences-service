import { PrismaClient } from '@prisma/client';
import { DecisionEngine } from './decision.engine';
import { EvaluateRequest } from '../domain/types';

const prisma = new PrismaClient();

export class PreferencesService {
  
  public async getUserPreferences(userId: string) {
	const userPref = await prisma.userPreference.findUnique({ where: { userId } });
	if (!userPref) {
	  return { userId, channelsMap: {}, quietHours: null };
	}
	return {
	  userId: userPref.userId,
	  channelsMap: userPref.channelsMap,
	  quietHours: userPref.quietHoursStart ? {
		start: userPref.quietHoursStart,
		end: userPref.quietHoursEnd,
		timezone: userPref.timezone
	  } : null
	};
  }

  public async updateUserPreferences(userId: string, body: any) {
	const { channelsMap, quietHours } = body;
	const updateData: any = {};
	
	if (channelsMap) updateData.channelsMap = channelsMap;
	if (quietHours) {
	  updateData.quietHoursStart = quietHours.start;
	  updateData.quietHoursEnd = quietHours.end;
	  updateData.timezone = quietHours.timezone;
	}

	const updated = await prisma.userPreference.upsert({
	  where: { userId },
	  update: updateData,
	  create: {
		userId,
		channelsMap: channelsMap || {},
		quietHoursStart: quietHours?.start || null,
		quietHoursEnd: quietHours?.end || null,
		timezone: quietHours?.timezone || 'UTC'
	  }
	});

	return { success: true, userId: updated.userId };
  }

  public async evaluateNotification(body: EvaluateRequest) {
	const [globalPolicies, userPref, defaults] = await Promise.all([
	  prisma.globalPolicy.findMany(),
	  prisma.userPreference.findUnique({ where: { userId: body.userId } }),
	  prisma.defaultPreference.findMany()
	]);

	const userPrefFormatted = userPref ? {
	  channelsMap: userPref.channelsMap as Record<string, boolean>,
	  quietHoursStart: userPref.quietHoursStart,
	  quietHoursEnd: userPref.quietHoursEnd,
	  timezone: userPref.timezone
	} : null;

	const evaluation = DecisionEngine.evaluate(body, globalPolicies, userPrefFormatted, defaults);
	
	// Выполнение требования Observability из ТЗ (Логирование бизнес-решений)
	console.log(`[DECISION] User: ${body.userId} | Type: ${body.notificationType} | Channel: ${body.channel} | Result: ${evaluation.decision} | Reason: ${evaluation.reason}`);
	
	return evaluation;
  }
}
