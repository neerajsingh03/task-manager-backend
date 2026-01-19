import Task from '../models/task.model.js';
import User from '../models/user.model.js';
import { TASK_STATUS } from '../constants/taskStatus.js';
import { ROLES } from '../constants/roles.js';
import * as notificationService from './notification.service.js';

//  Create New Task
export const createTask = async (taskData, userId) => {
  const task = await Task.create({
    ...taskData,
    createdBy: userId
  });

  const populatedTask = await Task.findById(task._id)
    .populate('createdBy', 'username email')
    .populate('assignedTo', 'username email');

  // NOTIFICATION: If assigned to someone else
  if (task.assignedTo && task.assignedTo._id.toString() !== userId.toString()) {
    notificationService.notifyUser(task.assignedTo._id, 'task_assigned', {
      message: `You have been assigned a new task: ${task.title}`,
      task: populatedTask
    });
  }

  // NOTIFICATION: Notify Admins
  notificationService.notifyAdmins('new_task_created', {
    message: `New task created by ${populatedTask.createdBy.username}`,
    task: populatedTask
  });

  return populatedTask;
};


// Get All Tasks (with filtering, sorting, pagination)
export const getAllTasks = async (query, user) => {
  const {
    status,
    priority,
    assignedTo,
    team,
    search,
    dueDateFrom,
    dueDateTo,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    order = 'desc'
  } = query;

  // Build filter object
  const filter = {};

  // Role-based filtering
  if (user.role === ROLES.USER) {
    // User can only see their own tasks (created or assigned)
    filter.$or = [
      { createdBy: user.id },
      { assignedTo: user.id }
    ];
  } else if (user.role === ROLES.MANAGER) {
    // Manager can see their team's tasks + their own
    filter.$or = [
      { createdBy: user.id },
      { assignedTo: user.id },
      { team: user.team }
    ];
  }
  // Admin can see all tasks (no filter needed)

  // Apply additional filters
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (team) filter.team = team;

  // Assigned to filter (only for admin/manager)
  if (assignedTo && user.role !== ROLES.USER) {
    filter.assignedTo = assignedTo;
  }

  // Date range filter
  if (dueDateFrom || dueDateTo) {
    filter.dueDate = {};
    if (dueDateFrom) filter.dueDate.$gte = new Date(dueDateFrom);
    if (dueDateTo) filter.dueDate.$lte = new Date(dueDateTo);
  }

  // Text search
  if (search) {
    filter.$text = { $search: search };
  }

  // Pagination
  const skip = (page - 1) * limit;

  // Sort
  const sortOrder = order === 'asc' ? 1 : -1;
  const sortOptions = { [sortBy]: sortOrder };

  // Execute query
  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('createdBy', 'username email')
      .populate('assignedTo', 'username email')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit)),
    Task.countDocuments(filter)
  ]);

  return {
    tasks,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    }
  };
};


// Get Single Task by ID
export const getTaskById = async (taskId, user) => {
  const task = await Task.findById(taskId)
    .populate('createdBy', 'username email')
    .populate('assignedTo', 'username email');

  if (!task) {
    return null;
  }

  // Check access permission
  const hasAccess = checkTaskAccess(task, user);
  if (!hasAccess) {
    return { accessDenied: true };
  }

  return task;
};


// Update Task
export const updateTask = async (taskId, updateData, user) => {
  const task = await Task.findById(taskId);

  if (!task) {
    return null;
  }

  // Check access permission
  const hasAccess = checkTaskAccess(task, user, 'update');
  if (!hasAccess) {
    return { accessDenied: true };
  }

  // Update fields
  Object.keys(updateData).forEach((key) => {
    task[key] = updateData[key];
  });

  await task.save();

  const populatedTask = await Task.findById(task._id)
  .populate('assignedTo', 'username email');

  //  NOTIFICATION: Notify Assignee if someone else updated it
  if (populatedTask.assignedTo && populatedTask.assignedTo._id.toString() !== user._id.toString()) {
    notificationService.notifyUser(populatedTask.assignedTo._id, 'task_updated', {
      message: `Task "${populatedTask.title}" has been updated`,
      task: populatedTask
    });
  }
  return populatedTask;
};


// Delete Task
export const deleteTask = async (taskId, user) => {
  const task = await Task.findById(taskId);

  if (!task) {
    return null;
  }

  // Check access permission
  const hasAccess = checkTaskAccess(task, user, 'delete');
  if (!hasAccess) {
    return { accessDenied: true };
  }

  await Task.findByIdAndDelete(taskId);

  return { deleted: true };
};


// Assign Task to User
export const assignTask = async (taskId, assignedToId, user) => {
  const task = await Task.findById(taskId);

  if (!task) {
    return null;
  }

  // Check if user can assign tasks
  if (user.role === ROLES.USER) {
    return { accessDenied: true };
  }

  // Verify assignee exists
  const assignee = await User.findById(assignedToId);
  if (!assignee) {
    return { userNotFound: true };
  }

  // Manager can only assign to team members
  if (user.role === ROLES.MANAGER) {
    if (assignee.team !== user.team) {
      return { notInTeam: true };
    }
  }

  task.assignedTo = assignedToId;
  await task.save();

  const populatedTask = await Task.findById(task._id)
    .populate('createdBy', 'username email')
    .populate('assignedTo', 'username email');

  //  NOTIFICATION: Notify the new Assignee
  notificationService.notifyUser(assignedToId, 'task_assigned', {
    message: `You have been assigned a task: ${populatedTask.title}`,
    task: populatedTask,
    assignedBy: user.username
  });

  return populatedTask;
};


// Get Tasks Assigned to User
export const getAssignedTasks = async (userId, query) => {
  const { page = 1, limit = 10, status, priority } = query;

  const filter = { assignedTo: userId };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('createdBy', 'username email')
      .sort({ dueDate: 1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Task.countDocuments(filter)
  ]);

  return {
    tasks,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};


// Get My Created Tasks
export const getMyTasks = async (userId, query) => {
  const { page = 1, limit = 10, status, priority } = query;

  const filter = { createdBy: userId };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const skip = (page - 1) * limit;

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('assignedTo', 'username email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Task.countDocuments(filter)
  ]);

  return {
    tasks,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  };
};


//Update Task Status
export const updateTaskStatus = async (taskId, status, user) => {
  const task = await Task.findById(taskId);

  if (!task) {
    return null;
  }

  // Check access
  const hasAccess = checkTaskAccess(task, user, 'update');
  if (!hasAccess) {
    return { accessDenied: true };
  }

  task.status = status;
  await task.save();

  const populatedTask = await Task.findById(task._id)
    .populate('createdBy', 'username email')
    .populate('assignedTo', 'username email');

  // NOTIFICATION: Notify Creator if Assignee updates status
  if (populatedTask.createdBy._id.toString() !== user._id.toString()) {
    notificationService.notifyUser(populatedTask.createdBy._id, 'task_status_changed', {
      message: `Task "${populatedTask.title}" status changed to ${status}`,
      task: populatedTask,
      updatedBy: user.username
    });
  }

  return populatedTask;
};


// Helper: Check Task Access Permission
const checkTaskAccess = (task, user, action = 'view') => {
  // Admin has full access
  if (user.role === ROLES.ADMIN) {
    return true;
  }
  // Manager can access tasks they created or assigned to them
  if (user.role === ROLES.MANAGER) {
    // Check if creator
    if (task.createdBy.toString() === user.id.toString()) {
      return true;
    }
    // Check if assignee
    if (task.assignedTo?.toString() === user.id.toString()) {
      return true;
    }
    // Manager can also view/update tasks they assigned to others
    return false;
  }
  // User can only access their own tasks
  if (user.role === ROLES.USER) {
    if (action === 'delete') {
      return task.createdBy.toString() === user.id.toString();
    }
    if (task.createdBy.toString() === user.id.toString()) {
      return true;
    }
    if (task.assignedTo?.toString() === user.id.toString()) {
      return true;
    }
    return false;
  }

  return false;
};


export default {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  assignTask,
  getAssignedTasks,
  getMyTasks,
  updateTaskStatus
};