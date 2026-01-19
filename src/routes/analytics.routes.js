import express from 'express';
import * as analyticsController from '../controllers/analytics.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

router.use(protect);
router.get('/overview', analyticsController.getOverallStats);
router.get('/my', analyticsController.getMyStats);
router.get('/by-priority', analyticsController.getStatsByPriority);
router.get('/by-status', analyticsController.getStatsByStatus);
router.get(
  '/users',
  authorize(ROLES.ADMIN),
  analyticsController.getUserWiseStats
);
router.get('/overdue', analyticsController.getOverdueTasks);

export default router;