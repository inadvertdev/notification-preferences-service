import request from 'supertest';
import { app } from '../../src/app';

describe('Preferences API - Integration Tests', () => {
  it('should successfully update and return user preferences', async () => {
	const userId = 'user-test-api';
	
	const updateRes = await request(app)
	  .post(`/users/${userId}/preferences`)
	  .send({
		channelsMap: { "marketing_email_email": false }
	  });
	
	expect(updateRes.status).toBe(200);
	expect(updateRes.body.success).toBe(true);

	const getRes = await request(app).get(`/users/${userId}/preferences`);
	expect(getRes.status).toBe(200);
	expect(getRes.body.channelsMap).toHaveProperty('marketing_email_email', false);
  });
});
