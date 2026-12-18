const express = require('express');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
} = require('../controllers/taskController');
const {
  createTaskRules,
  updateTaskRules,
  handleValidationErrors,
} = require('../middleware/validateTask');

const router = express.Router();

// Register /stats before /:id routes so "stats" is never treated as an :id
router.get('/stats', getTaskStats);
router.get('/', getTasks);
router.post('/', createTaskRules, handleValidationErrors, createTask);
router.put('/:id', updateTaskRules, handleValidationErrors, updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
