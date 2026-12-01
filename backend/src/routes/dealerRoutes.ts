import { Router } from 'express';
import { dealerController } from '../controllers/dealerController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('DEALER'));

router.get('/dashboard', dealerController.getDashboard);
router.get('/profile', dealerController.getProfile);
router.get('/inventory', dealerController.getInventory);
router.get('/distributions', dealerController.getDistributions);
router.post('/distributions', dealerController.recordDistribution);
router.get('/performance', dealerController.getPerformance);

export default router;
