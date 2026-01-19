import mongoose from 'mongoose';
import { PRIORITY_LIST, PRIORITIES } from '../constants/priorities.js';
import { TASK_STATUS_LIST, TASK_STATUS } from '../constants/taskStatus.js';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },

    dueDate: {
      type: Date,
      required: [true, 'Due date is required']
    },

    priority: {
      type: String,
      enum: {
        values: PRIORITY_LIST,
        message: 'Priority must be low, medium, or high'
      },
      default: PRIORITIES.MEDIUM
    },

    status: {
      type: String,
      enum: {
        values: TASK_STATUS_LIST,
        message: 'Invalid task status'
      },
      default: TASK_STATUS.PENDING
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    team: {
      type: String,
      trim: true,
      default: null
    },

    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Indexes
taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ createdBy: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ team: 1 });

// Pre-save middleware
taskSchema.pre('save', function () {
  if (this.isModified('status') && this.status === TASK_STATUS.COMPLETED) {
    this.completedAt = new Date();
  }
});

// Virtual: overdue check
taskSchema.virtual('isOverdue').get(function () {
  if (this.status === TASK_STATUS.COMPLETED) return false;
  return new Date() > this.dueDate;
});

// Include virtuals
taskSchema.set('toJSON', { virtuals: true });
taskSchema.set('toObject', { virtuals: true });

const Task = mongoose.model('Task', taskSchema);

export default Task;
