import axios from 'axios';

// Single Axios instance configured for the Vite proxy (/api -> http://localhost:5000/api)
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extracts a readable error message from an Axios error response.
 */
const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  return error.message || 'Something went wrong. Please try again.';
};

/**
 * Fetch tasks with optional status, priority, and search query params.
 */
export const fetchTasks = async ({ status = '', priority = '', search = '' } = {}) => {
  try {
    const params = {};
    if (status) params.status = status;
    if (priority) params.priority = priority;
    if (search.trim()) params.search = search.trim();

    const response = await api.get('/tasks', { params });
    return response.data.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

/**
 * Fetch task statistics (total, completed, pending, overdue).
 */
export const fetchTaskStats = async () => {
  try {
    const response = await api.get('/tasks/stats');
    return response.data.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

/**
 * Create a new task.
 */
export const createTask = async (taskData) => {
  try {
    const response = await api.post('/tasks', taskData);
    return response.data.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

/**
 * Update an existing task by ID.
 */
export const updateTask = async (id, taskData) => {
  try {
    const response = await api.put(`/tasks/${id}`, taskData);
    return response.data.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};

/**
 * Delete a task by ID.
 */
export const deleteTask = async (id) => {
  try {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
};
