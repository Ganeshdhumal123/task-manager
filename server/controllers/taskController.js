const mongoose = require('mongoose');
const Task = require('../models/Task');

/**
 * Helper to create an Error with an HTTP status code.
 */
const createHttpError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * GET /api/tasks?status=&priority=&search=
 * Lists tasks with optional status filter, priority filter, and title search.
 */
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    const filter = {};

    if (status && ['Pending', 'Completed'].includes(status)) {
      filter.status = status;
    }

    if (priority && ['Low', 'Medium', 'High'].includes(priority)) {
      filter.priority = priority;
    }

    if (search && search.trim()) {
      // Escape special regex characters so user input is matched safely
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.title = { $regex: escapedSearch, $options: 'i' };
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/tasks
 * Creates a new task from validated request body fields.
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    const task = await Task.create({
      title,
      description,
      priority,
      status,
      dueDate: dueDate || null,
    });

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/tasks/:id
 * Updates an existing task by ID.
 */
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError(400, 'Invalid task ID format'));
    }

    // Only pick allowed fields that were explicitly sent in the request
    const updates = {};
    const allowedFields = ['title', 'description', 'priority', 'status', 'dueDate'];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = field === 'dueDate' && !req.body[field] ? null : req.body[field];
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedTask) {
      return next(createHttpError(404, 'Task not found'));
    }

    res.status(200).json({ success: true, data: updatedTask });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/tasks/:id
 * Deletes a task by ID.
 */
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError(400, 'Invalid task ID format'));
    }

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return next(createHttpError(404, 'Task not found'));
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/tasks/stats
 * Uses MongoDB aggregation to count total, completed, pending, and overdue tasks.
 * Overdue = Pending tasks whose dueDate is strictly before today (00:00:00 UTC).
 */
const getTaskStats = async (req, res, next) => {
  try {
    // HTML date inputs (YYYY-MM-DD) are stored as UTC midnight,
    // so comparing against UTC start of today avoids local timezone off-by-one issues.
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    const [stats] = await Task.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
          },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$status', 'Pending'] },
                    { $ne: ['$dueDate', null] },
                    { $lt: ['$dueDate', startOfToday] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          total: 1,
          completed: 1,
          pending: 1,
          overdue: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: stats || { total: 0, completed: 0, pending: 0, overdue: 0 },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
};
