import { Router } from 'express';
import { customerController } from '../controllers/customerController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { verificationLimiter } from '../middleware/rateLimiter';
import { verifyProductSchema } from '../validators/codeValidator';
import { updateProfileSchema } from '../validators/customerValidator';
import { redeemRewardSchema } from '../validators/rewardValidator';

const router = Router();

router.use(authenticate, authorize('CUSTOMER'));

router.get('/dashboard', customerController.getDashboard);
router.post('/verify-product', verificationLimiter, validate(verifyProductSchema), customerController.verifyProduct);
router.get('/points', customerController.getPoints);
router.get('/transactions', customerController.getTransactions);
router.get('/purchases', customerController.getPurchases);
router.get('/rewards', customerController.getRewards);
router.post('/rewards/:id/redeem', validate(redeemRewardSchema), customerController.redeemReward);
router.get('/profile', customerController.getProfile);
router.put('/profile', validate(updateProfileSchema), customerController.updateProfile);

export default router;
