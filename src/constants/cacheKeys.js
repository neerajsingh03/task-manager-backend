export const CACHE_KEYS = {
  // Task related
  ALL_TASKS: (userId) => `tasks:all:${userId}`,
  TASK_BY_ID: (taskId) => `tasks:${taskId}`,
  MY_TASKS: (userId) => `tasks:my:${userId}`,
  ASSIGNED_TASKS: (userId) => `tasks:assigned:${userId}`,

  // Analytics related
  ANALYTICS_OVERVIEW: (userId) => `analytics:overview:${userId}`,
  ANALYTICS_BY_PRIORITY: (userId) => `analytics:priority:${userId}`,
  ANALYTICS_BY_STATUS: (userId) => `analytics:status:${userId}`,
  ANALYTICS_USER_WISE: 'analytics:users',

  // User related
  USER_PROFILE: (userId) => `user:profile:${userId}`
};

export const CACHE_TTL = {
  SHORT: 60,         // 1 minute
  MEDIUM: 300,       // 5 minutes
  LONG: 3600,        // 1 hour
  ANALYTICS: 600     // 10 minutes
};