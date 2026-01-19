/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Task analytics and statistics endpoints
 */

/**
 * @swagger
 * /api/analytics/overview:
 *   get:
 *     summary: Get overall task statistics
 *     description: Get total, pending, in-progress, completed, and overdue task counts
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                       example: 50
 *                     pending:
 *                       type: integer
 *                       example: 15
 *                     inProgress:
 *                       type: integer
 *                       example: 20
 *                     completed:
 *                       type: integer
 *                       example: 10
 *                     overdue:
 *                       type: integer
 *                       example: 5
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/analytics/my:
 *   get:
 *     summary: Get my task statistics
 *     description: Get statistics for tasks created by and assigned to the user
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     created:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         completed:
 *                           type: integer
 *                         pending:
 *                           type: integer
 *                         inProgress:
 *                           type: integer
 *                         overdue:
 *                           type: integer
 *                     assigned:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                         completed:
 *                           type: integer
 *                         pending:
 *                           type: integer
 *                         inProgress:
 *                           type: integer
 *                         overdue:
 *                           type: integer
 */

/**
 * @swagger
 * /api/analytics/by-priority:
 *   get:
 *     summary: Get statistics by priority
 *     description: Get task counts grouped by priority (low, medium, high)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: "high"
 *                       total:
 *                         type: integer
 *                       completed:
 *                         type: integer
 *                       pending:
 *                         type: integer
 */

/**
 * @swagger
 * /api/analytics/by-status:
 *   get:
 *     summary: Get statistics by status
 *     description: Get task counts grouped by status
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics fetched successfully
 */

/**
 * @swagger
 * /api/analytics/users:
 *   get:
 *     summary: Get user-wise statistics
 *     description: Get task statistics for all users (Admin only)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       username:
 *                         type: string
 *                       email:
 *                         type: string
 *                       total:
 *                         type: integer
 *                       completed:
 *                         type: integer
 *                       pending:
 *                         type: integer
 *                       completionRate:
 *                         type: number
 *                         example: 75.5
 *       403:
 *         description: Access denied (Admin only)
 */

/**
 * @swagger
 * /api/analytics/overdue:
 *   get:
 *     summary: Get overdue tasks
 *     description: Get list of tasks that are past due date and not completed
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Overdue tasks fetched successfully
 */