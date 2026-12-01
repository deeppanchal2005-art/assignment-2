import { Router } from 'express';
import { adminController } from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createProductSchema, updateProductSchema } from '../validators/productValidator';
import { generateCodesSchema } from '../validators/codeValidator';
import { createRewardSchema, updateRewardSchema } from '../validators/rewardValidator';
import { createDealerSchema, updateDealerSchema, updateDealerStatusSchema } from '../validators/dealerValidator';
import { updateCustomerStatusSchema } from '../validators/customerValidator';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

// Dashboard & Reports
router.get('/dashboard', adminController.getDashboard);
router.get('/reports', adminController.getReports);

// Customers
router.get('/customers', adminController.getCustomers);
router.get('/customers/:id', adminController.getCustomerById);
router.patch('/customers/:id/status', validate(updateCustomerStatusSchema), adminController.updateCustomerStatus);

// Dealers
router.get('/dealers', adminController.getDealers);
router.post('/dealers', validate(createDealerSchema), adminController.createDealer);
router.get('/dealers/:id', adminController.getDealerById);
router.put('/dealers/:id', validate(updateDealerSchema), adminController.updateDealer);
router.patch('/dealers/:id/status', validate(updateDealerStatusSchema), adminController.updateDealerStatus);

// Products
router.get('/products', adminController.getProducts);
router.post('/products', validate(createProductSchema), adminController.createProduct);
router.get('/products/:id', adminController.getProductById);
router.put('/products/:id', validate(updateProductSchema), adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

// QR Codes
router.get('/codes', adminController.getCodes);
router.post('/codes/generate', validate(generateCodesSchema), adminController.generateCodes);
router.get('/codes/batch/:batchId/export', adminController.exportBatch);
router.get('/codes/:id', adminController.getCodeById);
router.patch('/codes/:id/status', adminController.updateCodeStatus);

// Rewards
router.get('/rewards', adminController.getRewards);
router.post('/rewards', validate(createRewardSchema), adminController.createReward);
router.put('/rewards/:id', validate(updateRewardSchema), adminController.updateReward);
router.delete('/rewards/:id', adminController.deleteReward);

// Fraud Alerts
router.get('/fraud-alerts', adminController.getFraudAlerts);
router.put('/fraud-alerts/:id', adminController.updateFraudAlertStatus);

export default router;
