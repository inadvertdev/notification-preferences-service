export type NotificationType = 'transactional_email' | 'marketing_email' | 'marketing_sms' | 'transactional_sms' | 'marketing_push';
export type Channel = 'email' | 'sms' | 'messenger' | 'push';
export type Region = 'EU' | 'US' | 'CIS' | 'ASIA';

export interface EvaluateRequest {
  userId: string;
  notificationType: NotificationType;
  channel: Channel;
  region: Region;
  datetime: string; 
}

export type Decision = 'allow' | 'deny';

export interface EvaluateResponse {
  decision: Decision;
  reason: 'allowed_by_user' | 'allowed_by_default' | 'blocked_by_global_policy' | 'blocked_by_quiet_hours' | 'disabled_by_user' | 'disabled_by_default';
}
