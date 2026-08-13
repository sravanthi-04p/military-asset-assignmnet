import express from 'express';
import {
  createAssignment,
  listAssignments,
  createExpenditure,
  listExpenditures
} from '../controllers/assignmentController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles, enforceBaseScope } from '../middlewares/rbacMiddleware.js';

const router = express.Router();

router.get('/assignments', authenticateToken, enforceBaseScope, listAssignments);
router.post('/assignments', authenticateToken, authorizeRoles('ADMIN', 'BASE_COMMANDER'), createAssignment);

router.get('/expenditures', authenticateToken, enforceBaseScope, listExpenditures);
router.post('/expenditures', authenticateToken, authorizeRoles('ADMIN', 'BASE_COMMANDER'), createExpenditure);

export default router;
