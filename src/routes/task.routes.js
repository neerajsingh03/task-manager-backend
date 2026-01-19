import express from 'express';
import * as taskController from '../controllers/task.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { validateParams, validateQuery } from '../middlewares/validate.middleware.js';
import {
  createTaskSchema,
  updateTaskSchema,
  assignTaskSchema,
  taskQuerySchema,
  taskIdSchema,
  updateStatusSchema
} from '../validations/task.validation.js';
import { ROLES } from '../constants/roles.js';

const router = express.Router();

router.use(protect);

// TASK CRUD ROUTES
/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Private (All authenticated users)
 */
router.post(
  '/',
  validate(createTaskSchema),
  taskController.createTask
);

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks (with filters, pagination, sorting)
 * @access  Private (Role-based filtering)
 */
router.get(
  '/',
  validateQuery(taskQuerySchema),
  taskController.getAllTasks
);

/**
 * @route   GET /api/tasks/my
 * @desc    Get tasks created by me
 * @access  Private
 */
router.get(
  '/my',
  taskController.getMyTasks
);

/**
 * @route   GET /api/tasks/assigned/me
 * @desc    Get tasks assigned to me
 * @access  Private
 */
router.get(
  '/assigned/me',
  taskController.getAssignedTasks
);

/**
 * @route   GET /api/tasks/:id
 * @desc    Get single task by ID
 * @access  Private (Owner/Assignee/Admin/Manager)
 */
router.get(
  '/:id',
  validateParams(taskIdSchema),
  taskController.getTaskById
);

/**
 * @route   PUT /api/tasks/:id
 * @desc    Update task
 * @access  Private (Owner/Assignee/Admin/Manager)
 */
router.put(
  '/:id',
  validateParams(taskIdSchema),
  validate(updateTaskSchema),
  taskController.updateTask
);

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete task
 * @access  Private (Owner/Admin)
 */
router.delete(
  '/:id',
  validateParams(taskIdSchema),
  taskController.deleteTask
);

// ASK ASSIGNMENT ROUTES

/**
 * @route   PATCH /api/tasks/:id/assign
 * @desc    Assign task to a user
 * @access  Private (Admin/Manager only)
 */
router.patch(
  '/:id/assign',
  authorize(ROLES.ADMIN, ROLES.MANAGER),
  validateParams(taskIdSchema),
  validate(assignTaskSchema),
  taskController.assignTask
);

/**
 * @route   PATCH /api/tasks/:id/status
 * @desc    Update task status
 * @access  Private (Owner/Assignee/Admin/Manager)
 */
router.patch(
  '/:id/status',
  validateParams(taskIdSchema),
  validate(updateStatusSchema),
  taskController.updateTaskStatus
);

export default router;