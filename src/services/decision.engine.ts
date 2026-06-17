import { DateTime } from 'luxon';
import { EvaluateRequest, EvaluateResponse } from '../domain/types';

interface UserPrefData {
  channelsMap: Record<string, boolean>;
  quietHoursStart: string | null;
  quietHoursEnd: string | null;
  timezone: string;
}

export class DecisionEngine {
  public static evaluate(
	request: EvaluateRequest,
	globalPolicies: Array<{ notificationType: string; channel: string; region: string }>,
	userPref: UserPrefData | null,
	defaults: Array<{ notificationType: string; channel: string; isEnabled: boolean }>
  ): EvaluateResponse {
	const { notificationType, channel, region, datetime } = request;

	// 1. Проверка Глобальных политик (Самый высокий приоритет)
	const isGloballyBlocked = globalPolicies.some(
	  (p) => p.region === region && p.notificationType === notificationType && p.channel === channel
	);
	if (isGloballyBlocked) {
	  return { decision: 'deny', reason: 'blocked_by_global_policy' };
	}

	// 2. Проверка Quiet Hours (Блокирует всё, кроме транзакционных уведомлений)
	if (userPref?.quietHoursStart && userPref?.quietHoursEnd && !notificationType.startsWith('transactional')) {
	  const isInsideQuietHours = this.checkQuietHours(
		datetime,
		userPref.timezone,
		userPref.quietHoursStart,
		userPref.quietHoursEnd
	  );
	  if (isInsideQuietHours) {
		return { decision: 'deny', reason: 'blocked_by_quiet_hours' };
	  }
	}

	// 3. Проверка Индивидуальных настроек пользователя
	if (userPref) {
	  const userKey = `${notificationType}_${channel}`;
	  if (userPref.channelsMap[userKey] !== undefined) {
		const isAllowed = userPref.channelsMap[userKey];
		return {
		  decision: isAllowed ? 'allow' : 'deny',
		  reason: isAllowed ? 'allowed_by_user' : 'disabled_by_user',
		};
	  }
	}

	// 4. Проверка Системных дефолтов (Если у юзера нет кастомной настройки)
	const defaultSetting = defaults.find(
	  (d) => d.notificationType === notificationType && d.channel === channel
	);
	if (defaultSetting) {
	  return {
		decision: defaultSetting.isEnabled ? 'allow' : 'deny',
		reason: defaultSetting.isEnabled ? 'allowed_by_default' : 'disabled_by_default',
	  };
	}

	// Безопасный дефолт по умолчанию, если настройки не найдены вообще
	return { decision: 'deny', reason: 'disabled_by_default' };
  }

  private static checkQuietHours(dtIso: string, tz: string, startStr: string, endStr: string): boolean {
	// Переводим входящую дату отправки в таймзону пользователя
	const targetTime = DateTime.fromISO(dtIso).setZone(tz);
	if (!targetTime.isValid) return false;

	const [startH, startM] = startStr.split(':').map(Number);
	const [endH, endM] = endStr.split(':').map(Number);

	const startTime = targetTime.set({ hour: startH, minute: startM, second: 0, millisecond: 0 });
	let endTime = targetTime.set({ hour: endH, minute: endM, second: 0, millisecond: 0 });

	// Обработка интервала, переходящего через полночь (например, с 22:00 до 08:00)
	if (endTime < startTime) {
	  if (targetTime >= startTime) {
		endTime = endTime.plus({ days: 1 });
	  } else {
		return targetTime <= endTime;
	  }
	}

	return targetTime >= startTime && targetTime <= endTime;
  }
}
