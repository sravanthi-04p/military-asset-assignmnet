import express from 'express';
import { getDashboardMetrics, listBases, listEquipmentTypes } from '../controllers/assetController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { enforceBaseScope } from '../middlewares/rbacMiddleware.js';

const router = express.Router();

router.get('/dashboard', authenticateToken, enforceBaseScope, getDashboardMetrics);
router.get('/bases', authenticateToken, listBases);
router.get('/equipment-types', authenticateToken, listEquipmentTypes);

export default router;
