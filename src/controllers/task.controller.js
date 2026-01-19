import * as taskService from '../services/task.service.js';
import * as cacheService from '../services/cache.service.js';
import { CACHE_KEYS, CACHE_TTL } from '../constants/cacheKeys.js';
import { sendSuccess, sendError } from '../utils/response.js';

// Create New Task
export const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.body, req.user._id);

    // Invalidate related caches
    await cacheService.deleteCacheByPattern(`tasks:*:${req.user._id}`);
    await cacheService.deleteCacheByPattern(`analytics:*`);

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// Get All Tasks (With Caching)
export const getAllTasks = async (req, res, next) => {
  try {
    const query = req.validQuery || req.query;
    const cacheKey = `${CACHE_KEYS.ALL_TASKS(req.user._id)}:${JSON.stringify(query)}`;
    // console.log('Cache Key:', cacheKey);
    // Check Cache First
    const cachedData = await cacheService.getCache(cacheKey);
    if (cachedData) {
      return sendSuccess(res, {
        message: 'Tasks fetched successfully (cached)',
        data: cachedData.tasks,
        meta: cachedData.pagination
      });
    }

    // Fetch from DB
    const result = await taskService.getAllTasks(query, req.user);

    // Save to Cache
    await cacheService.setCache(cacheKey, result, CACHE_TTL.MEDIUM);

    return sendSuccess(res, {
      message: 'Tasks fetched successfully',
      data: result.tasks,
      meta: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

// Get Task By ID (With Caching)
export const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.validParams || req.params;
    const cacheKey = CACHE_KEYS.TASK_BY_ID(id);

    // Check Cache First
    const cachedTask = await cacheService.getCache(cacheKey);
    if (cachedTask && !cachedTask.accessDenied) {
      return sendSuccess(res, {
        message: 'Task fetched successfully (cached)',
        data: cachedTask
      });
    }

    // Fetch from DB
    const task = await taskService.getTaskById(id, req.user);

    if (!task) {
      return sendError(res, {
        statusCode: 404,
        message: 'Task not found'
      });
    }

    if (task.accessDenied) {
      return sendError(res, {
        statusCode: 403,
        message: 'Access denied'
      });
    }

    // Save to Cache
    await cacheService.setCache(cacheKey, task, CACHE_TTL.MEDIUM);

    return sendSuccess(res, {
      message: 'Task fetched successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// Update Task
export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.validParams || req.params;
    const task = await taskService.updateTask(id, req.body, req.user);

    if (!task) {
      return sendError(res, {
        statusCode: 404,
        message: 'Task not found'
      });
    }

    if (task.accessDenied) {
      return sendError(res, {
        statusCode: 403,
        message: 'Access denied'
      });
    }

    // Invalidate Caches
    await cacheService.deleteCache(CACHE_KEYS.TASK_BY_ID(id));
    await cacheService.deleteCacheByPattern(`tasks:*`);
    await cacheService.deleteCacheByPattern(`analytics:*`);

    return sendSuccess(res, {
      message: 'Task updated successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};

// Delete Task
export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.validParams || req.params;
    const result = await taskService.deleteTask(id, req.user);

    if (!result) {
      return sendError(res, {
        statusCode: 404,
        message: 'Task not found'
      });
    }

    if (result.accessDenied) {
      return sendError(res, {
        statusCode: 403,
        message: 'Access denied'
      });
    }

    // Invalidate Caches
    await cacheService.deleteCache(CACHE_KEYS.TASK_BY_ID(id));
    await cacheService.deleteCacheByPattern(`tasks:*`);
    await cacheService.deleteCacheByPattern(`analytics:*`);

    return sendSuccess(res, {
      message: 'Task deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Assign Task
export const assignTask = async (req, res, next) => {
  try {
    const { id } = req.validParams || req.params;
    const result = await taskService.assignTask(
      id,
      req.body.assignedTo,
      req.user
    );

    if (!result) {
      return sendError(res, {
        statusCode: 404,
        message: 'Task not found'
      });
    }

    if (result.accessDenied) {
      return sendError(res, {
        statusCode: 403,
        message: 'Only Admin and Manager can assign tasks'
      });
    }

    if (result.userNotFound) {
      return sendError(res, {
        statusCode: 404,
        message: 'User not found'
      });
    }

    //  Invalidate Caches
    await cacheService.deleteCache(CACHE_KEYS.TASK_BY_ID(id));
    await cacheService.deleteCacheByPattern(`tasks:*`);

    return sendSuccess(res, {
      message: 'Task assigned successfully',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

//  Get My Tasks (With Caching)
export const getMyTasks = async (req, res, next) => {
  try {
    const query = req.validQuery || req.query;
    const cacheKey = `${CACHE_KEYS.MY_TASKS(req.user._id)}:${JSON.stringify(query)}`;

    //Check Cache
    const cachedData = await cacheService.getCache(cacheKey);
    if (cachedData) {
      return sendSuccess(res, {
        message: 'Your tasks fetched successfully (cached)',
        data: cachedData.tasks,
        meta: cachedData.pagination
      });
    }

    const result = await taskService.getMyTasks(req.user._id, query);

    // Save to Cache
    await cacheService.setCache(cacheKey, result, CACHE_TTL.MEDIUM);

    return sendSuccess(res, {
      message: 'Your tasks fetched successfully',
      data: result.tasks,
      meta: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

// Get Assigned Tasks (With Caching)
export const getAssignedTasks = async (req, res, next) => {
  try {
    const query = req.validQuery || req.query;
    const cacheKey = `${CACHE_KEYS.ASSIGNED_TASKS(req.user._id)}:${JSON.stringify(query)}`;

    // Check Cache
    const cachedData = await cacheService.getCache(cacheKey);
    if (cachedData) {
      return sendSuccess(res, {
        message: 'Assigned tasks fetched successfully (cached)',
        data: cachedData.tasks,
        meta: cachedData.pagination
      });
    }

    const result = await taskService.getAssignedTasks(req.user._id, query);

    // Save to Cache
    await cacheService.setCache(cacheKey, result, CACHE_TTL.MEDIUM);

    return sendSuccess(res, {
      message: 'Assigned tasks fetched successfully',
      data: result.tasks,
      meta: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

// Update Task Status
export const updateTaskStatus = async (req, res, next) => {
  try {
    const { id } = req.validParams || req.params;
    const task = await taskService.updateTaskStatus(
      id,
      req.body.status,
      req.user
    );

    if (!task) {
      return sendError(res, {
        statusCode: 404,
        message: 'Task not found'
      });
    }

    if (task.accessDenied) {
      return sendError(res, {
        statusCode: 403,
        message: 'Access denied'
      });
    }

    //  Invalidate Caches
    await cacheService.deleteCache(CACHE_KEYS.TASK_BY_ID(id));
    await cacheService.deleteCacheByPattern(`tasks:*`);
    await cacheService.deleteCacheByPattern(`analytics:*`);

    return sendSuccess(res, {
      message: 'Task status updated successfully',
      data: task
    });
  } catch (error) {
    next(error);
  }
};