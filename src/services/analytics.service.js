import Task from '../models/task.model.js';
import User from '../models/user.model.js';
import { TASK_STATUS } from '../constants/taskStatus.js';
import { ROLES } from '../constants/roles.js';

//Get Overall Task Statistics
export const getOverallStats = async (user) => {
  let matchFilter = {};

  // Role-based filtering
  if (user.role === ROLES.USER) {
    matchFilter.$or = [
      { createdBy: user._id },
      { assignedTo: user._id }
    ];
  } else if (user.role === ROLES.MANAGER) {
    matchFilter.$or = [
      { createdBy: user._id },
      { assignedTo: user._id }
    ];
  }
  // Admin sees all tasks
  const stats = await Task.aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.PENDING] }, 1, 0] }
        },
        inProgress: {
          $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.IN_PROGRESS] }, 1, 0] }
        },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.COMPLETED] }, 1, 0] }
        },
        overdue: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $lt: ['$dueDate', new Date()] },
                  { $ne: ['$status', TASK_STATUS.COMPLETED] }
                ]
              },
              1,
              0
            ]
          }
        }
      }
    }
  ]);

  return stats[0] || {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0
  };
};


//Get Stats by Priority
export const getStatsByPriority = async (user) => {
  let matchFilter = {};

  if (user.role === ROLES.USER) {
    matchFilter.$or = [
      { createdBy: user._id },
      { assignedTo: user._id }
    ];
  } else if (user.role === ROLES.MANAGER) {
    matchFilter.$or = [
      { createdBy: user._id },
      { assignedTo: user._id }
    ];
  }

  const stats = await Task.aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id: '$priority',
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.COMPLETED] }, 1, 0] }
        },
        pending: {
          $sum: { $cond: [{ $ne: ['$status', TASK_STATUS.COMPLETED] }, 1, 0] }
        }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  return stats;
};


//Get Stats by Status
export const getStatsByStatus = async (user) => {
  let matchFilter = {};

  if (user.role === ROLES.USER) {
    matchFilter.$or = [
      { createdBy: user._id },
      { assignedTo: user._id }
    ];
  } else if (user.role === ROLES.MANAGER) {
    matchFilter.$or = [
      { createdBy: user._id },
      { assignedTo: user._id }
    ];
  }

  const stats = await Task.aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  return stats;
};


//  Get User-wise Statistics (Admin/Manager only)
export const getUserWiseStats = async (user) => {
  // Only Admin can see all users stats
  if (user.role !== ROLES.ADMIN) {
    return { accessDenied: true };
  }

  const stats = await Task.aggregate([
    {
      $group: {
        _id: '$assignedTo',
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.COMPLETED] }, 1, 0] }
        },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.PENDING] }, 1, 0] }
        },
        inProgress: {
          $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.IN_PROGRESS] }, 1, 0] }
        },
        overdue: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $lt: ['$dueDate', new Date()] },
                  { $ne: ['$status', TASK_STATUS.COMPLETED] }
                ]
              },
              1,
              0
            ]
          }
        }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }
    },
    { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 1,
        username: { $ifNull: ['$user.username', 'Unassigned'] },
        email: { $ifNull: ['$user.email', null] },
        total: 1,
        completed: 1,
        pending: 1,
        inProgress: 1,
        overdue: 1,
        completionRate: {
          $cond: [
            { $eq: ['$total', 0] },
            0,
            { $multiply: [{ $divide: ['$completed', '$total'] }, 100] }
          ]
        }
      }
    },
    { $sort: { total: -1 } }
  ]);

  return stats;
};


//  Get My Statistics
export const getMyStats = async (userId) => {
  const [createdStats, assignedStats] = await Promise.all([
    // Tasks I created
    Task.aggregate([
      { $match: { createdBy: userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.COMPLETED] }, 1, 0] }
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.PENDING] }, 1, 0] }
          },
          inProgress: {
            $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.IN_PROGRESS] }, 1, 0] }
          },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lt: ['$dueDate', new Date()] },
                    { $ne: ['$status', TASK_STATUS.COMPLETED] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      }
    ]),
    // Tasks assigned to me
    Task.aggregate([
      { $match: { assignedTo: userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.COMPLETED] }, 1, 0] }
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.PENDING] }, 1, 0] }
          },
          inProgress: {
            $sum: { $cond: [{ $eq: ['$status', TASK_STATUS.IN_PROGRESS] }, 1, 0] }
          },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lt: ['$dueDate', new Date()] },
                    { $ne: ['$status', TASK_STATUS.COMPLETED] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      }
    ])
  ]);

  const defaultStats = { total: 0, completed: 0, pending: 0, inProgress: 0, overdue: 0 };

  return {
    created: createdStats[0] || defaultStats,
    assigned: assignedStats[0] || defaultStats
  };
};


// Get Overdue Tasks
export const getOverdueTasks = async (user) => {
  let matchFilter = {
    dueDate: { $lt: new Date() },
    status: { $ne: TASK_STATUS.COMPLETED }
  };

  if (user.role === ROLES.USER) {
    matchFilter.$or = [
      { createdBy: user._id },
      { assignedTo: user._id }
    ];
  } else if (user.role === ROLES.MANAGER) {
    matchFilter.$or = [
      { createdBy: user._id },
      { assignedTo: user._id }
    ];
  }

  const tasks = await Task.find(matchFilter)
    .populate('createdBy', 'username email')
    .populate('assignedTo', 'username email')
    .sort({ dueDate: 1 })
    .limit(20);

  return tasks;
};