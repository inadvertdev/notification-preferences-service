import { Router } from 'express';
import { PreferencesController } from '../controllers/preferences.controller';
import { validateBody, evaluateSchema, updatePreferencesSchema } from '../middlewares/validation.middleware';

const router = Router();
const controller = new PreferencesController();

router.get('/users/:id/preferences', controller.getPreferences);
router.post('/users/:id/preferences', validateBody(updatePreferencesSchema), controller.updatePreferences);
router.post('/evaluate', validateBody(evaluateSchema), controller.evaluate);

export { router as preferencesRouter };
