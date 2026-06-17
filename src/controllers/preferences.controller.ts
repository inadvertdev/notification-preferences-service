import { Request, Response, NextFunction } from 'express';
import { PreferencesService } from '../services/preferences.service';
import { EvaluateRequest } from '../domain/types';

const preferencesService = new PreferencesService();

export class PreferencesController {
  
  // 1. GET /users/:id/preferences
  public async getPreferences(req: Request, res: Response, next: NextFunction) {
	try {
	  const { id } = req.params;
	  const result = await preferencesService.getUserPreferences(id);
	  return res.status(200).json(result);
	} catch (error) {
	  next(error);
	}
  }

  // 2. POST /users/:id/preferences
  public async updatePreferences(req: Request, res: Response, next: NextFunction) {
	try {
	  const { id } = req.params;
	  const result = await preferencesService.updateUserPreferences(id, req.body);
	  return res.status(200).json(result);
	} catch (error) {
	  next(error);
	}
  }

  // 3. POST /evaluate
  public async evaluate(req: Request, res: Response, next: NextFunction) {
	try {
	  const result = await preferencesService.evaluateNotification(req.body as EvaluateRequest);
	  return res.status(200).json(result);
	} catch (error) {
	  next(error);
	}
  }
}
