import Joi from 'joi';
import { PRIORITY_LIST } from '../constants/priorities.js';
import { TASK_STATUS_LIST } from '../constants/taskStatus.js';

// MongoDB ObjectId validation helper
const objectId = Joi.string().regex(/^[0-9a-fA-F]{24}$/, 'valid ObjectId');

// Create Task Validation
export const createTaskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(3)
    .max(100)
    .required()
    .messages({
      'string.empty': 'Title is required',
      'string.min': 'Title must be at least 3 characters',
      'string.max': 'Title cannot exceed 100 characters',
      'any.required': 'Title is required'
    }),

  description: Joi.string()
    .trim()
    .max(500)
    .allow('')
    .messages({
      'string.max': 'Description cannot exceed 500 characters'
    }),

  dueDate: Joi.date()
    .greater('now')
    .required()
    .messages({
      'date.greater': 'Due date must be in the future',
      'any.required': 'Due date is required'
    }),

  priority: Joi.string()
    .valid(...PRIORITY_LIST)
    .default('medium')
    .messages({
      'any.only': 'Priority must be low, medium, or high'
    }),

  status: Joi.string()
    .valid(...TASK_STATUS_LIST)
    .default('pending')
    .messages({
      'any.only': 'Status must be pending, in-progress, completed, or overdue'
    }),

  assignedTo: objectId
    .allow(null)
    .messages({
      'string.pattern.name': 'Assigned user ID must be a valid ObjectId'
    }),

  team: Joi.string()
    .trim()
    .max(50)
    .allow(null, '')
    .messages({
      'string.max': 'Team name cannot exceed 50 characters'
    })
});


// Update Task Validation
export const updateTaskSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(3)
    .max(100)
    .messages({
      'string.min': 'Title must be at least 3 characters',
      'string.max': 'Title cannot exceed 100 characters'
    }),

  description: Joi.string()
    .trim()
    .max(500)
    .allow('')
    .messages({
      'string.max': 'Description cannot exceed 500 characters'
    }),

  dueDate: Joi.date()
    .greater('now')
    .messages({
      'date.greater': 'Due date must be in the future'
    }),

  priority: Joi.string()
    .valid(...PRIORITY_LIST)
    .messages({
      'any.only': 'Priority must be low, medium, or high'
    }),

  status: Joi.string()
    .valid(...TASK_STATUS_LIST)
    .messages({
      'any.only': 'Status must be pending, in-progress, completed, or overdue'
    }),

  team: Joi.string()
    .trim()
    .max(50)
    .allow(null, '')
    .messages({
      'string.max': 'Team name cannot exceed 50 characters'
    })
}).min(1).messages({
  'object.min': 'At least one field is required to update'
});


// Assign Task Validation
export const assignTaskSchema = Joi.object({
  assignedTo: objectId
    .required()
    .messages({
      'string.pattern.name': 'Assigned user ID must be a valid ObjectId',
      'any.required': 'User ID is required to assign task'
    })
});


// Task Query/Filter Validation (GET request ke liye)
export const taskQuerySchema = Joi.object({
  // Filtering
  status: Joi.string()
    .valid(...TASK_STATUS_LIST)
    .messages({
      'any.only': 'Invalid status filter'
    }),

  priority: Joi.string()
    .valid(...PRIORITY_LIST)
    .messages({
      'any.only': 'Invalid priority filter'
    }),

  assignedTo: objectId
    .messages({
      'string.pattern.name': 'Invalid user ID format'
    }),

  team: Joi.string()
    .trim()
    .max(50),

  search: Joi.string()
    .trim()
    .max(100)
    .messages({
      'string.max': 'Search query too long'
    }),

  // Date range filter
  dueDateFrom: Joi.date(),
  dueDateTo: Joi.date()
    .greater(Joi.ref('dueDateFrom'))
    .messages({
      'date.greater': 'End date must be after start date'
    }),

  // Pagination
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      'number.min': 'Page must be at least 1'
    }),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10)
    .messages({
      'number.min': 'Limit must be at least 1',
      'number.max': 'Limit cannot exceed 100'
    }),

  // Sorting
  sortBy: Joi.string()
    .valid('createdAt', 'dueDate', 'priority', 'status', 'title')
    .default('createdAt')
    .messages({
      'any.only': 'Invalid sort field'
    }),

  order: Joi.string()
    .valid('asc', 'desc')
    .default('desc')
    .messages({
      'any.only': 'Order must be asc or desc'
    })
});


// Task ID Param Validation
export const taskIdSchema = Joi.object({
  id: objectId
    .required()
    .messages({
      'string.pattern.name': 'Invalid task ID format',
      'any.required': 'Task ID is required'
    })
});
// Update Status Only Validation
export const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...TASK_STATUS_LIST)
    .required()
    .messages({
      'any.only': 'Status must be pending, in-progress, completed, or overdue',
      'any.required': 'Status is required'
    })
});