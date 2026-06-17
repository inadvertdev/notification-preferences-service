import { DecisionEngine } from '../../src/services/decision.engine';
import { EvaluateRequest } from '../../src/domain/types';

describe('DecisionEngine - Unit Tests', () => {
  const mockDefaults = [{ notificationType: 'marketing_push', channel: 'push' as const, isEnabled: true }];
  const mockGlobalPolicies: any[] = [];

  it('should block marketing push during quiet hours (22:00 - 08:00)', () => {
	const request: EvaluateRequest = {
	  userId: 'user-1',
	  notificationType: 'marketing_push',
	  channel: 'push',
	  region: 'US',
	  datetime: '2026-05-21T23:30:00Z' 
	};

	const userPref = {
	  channelsMap: {},
	  quietHoursStart: '22:00',
	  quietHoursEnd: '08:00',
	  timezone: 'UTC'
	};

	const result = DecisionEngine.evaluate(request, mockGlobalPolicies, userPref, mockDefaults);
	expect(result.decision).toBe('deny');
	expect(result.reason).toBe('blocked_by_quiet_hours');
  });
});
