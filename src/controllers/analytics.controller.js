import * as analyticsService from '../services/analytics.service.js';
import * as cacheService from '../services/cache.service.js';
import { CACHE_KEYS, CACHE_TTL } from '../constants/cacheKeys.js';
import { sendSuccess, sendError } from '../utils/response.js';

// Get Overall Statistics (With Caching)
export const getOverallStats = async (req, res, next) => {
  try {
    const cacheKey = CACHE_KEYS.ANALYTICS_OVERVIEW(req.user._id);

    // Check Cache
    const cachedData = await cacheService.getCache(cacheKey);
    if (cachedData) {
      return sendSuccess(res, {
        message: 'Statistics fetched successfully (cached)',
        data: cachedData
      });
    }

    const stats = await analyticsService.getOverallStats(req.user);

    // Save to Cache
    await cacheService.setCache(cacheKey, stats, CACHE_TTL.ANALYTICS);

    return sendSuccess(res, {
      message: 'Statistics fetched successfully',
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

// Get Stats by Priority (With Caching)
export const getStatsByPriority = async (req, res, next) => {
  try {
    const cacheKey = CACHE_KEYS.ANALYTICS_BY_PRIORITY(req.user._id);

    const cachedData = await cacheService.getCache(cacheKey);
    if (cachedData) {
      return sendSuccess(res, {
        message: 'Priority statistics fetched successfully (cached)',
        data: cachedData
      });
    }

    const stats = await analyticsService.getStatsByPriority(req.user);

    await cacheService.setCache(cacheKey, stats, CACHE_TTL.ANALYTICS);

    return sendSuccess(res, {
      message: 'Priority statistics fetched successfully',
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

// Get Stats by Status (With Caching)
export const getStatsByStatus = async (req, res, next) => {
  try {
    const cacheKey = CACHE_KEYS.ANALYTICS_BY_STATUS(req.user._id);

    const cachedData = await cacheService.getCache(cacheKey);
    if (cachedData) {
      return sendSuccess(res, {
        message: 'Status statistics fetched successfully (cached)',
        data: cachedData
      });
    }

    const stats = await analyticsService.getStatsByStatus(req.user);

    await cacheService.setCache(cacheKey, stats, CACHE_TTL.ANALYTICS);

    return sendSuccess(res, {
      message: 'Status statistics fetched successfully',
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

// Get User-wise Statistics (With Caching)
export const getUserWiseStats = async (req, res, next) => {
  try {
    const cacheKey = CACHE_KEYS.ANALYTICS_USER_WISE;

    const cachedData = await cacheService.getCache(cacheKey);
    if (cachedData) {
      return sendSuccess(res, {
        message: 'User-wise statistics fetched successfully (cached)',
        data: cachedData
      });
    }

    const stats = await analyticsService.getUserWiseStats(req.user);

    if (stats.accessDenied) {
      return sendError(res, {
        statusCode: 403,
        message: 'Access denied. Only Admin can view user-wise statistics'
      });
    }

    await cacheService.setCache(cacheKey, stats, CACHE_TTL.ANALYTICS);

    return sendSuccess(res, {
      message: 'User-wise statistics fetched successfully',
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

//  Get My Statistics
export const getMyStats = async (req, res, next) => {
  try {
    const stats = await analyticsService.getMyStats(req.user._id);

    return sendSuccess(res, {
      message: 'Your statistics fetched successfully',
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

// Get Overdue Tasks
export const getOverdueTasks = async (req, res, next) => {
  try {
    const tasks = await analyticsService.getOverdueTasks(req.user);

    return sendSuccess(res, {
      message: 'Overdue tasks fetched successfully',
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};