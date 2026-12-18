import React, { useState, useEffect, useCallback } from 'react';
import StatsCards from '../components/StatsCards';
import TaskForm from '../components/TaskForm';
import FilterBar from '../components/FilterBar';
import TaskList from '../components/TaskList';
import {
  fetchTasks,
  fetchTaskStats,
  createTask,
  updateTask,
  deleteTask,
} from '../services/api';

const INITIAL_STATS = { total: 0, completed: 0, pending: 0, overdue: 0 };
const INITIAL_FILTERS = { status: '', priority: '', search: '' };

/**
 * Main page coordinating task data, filters, stats, and CRUD actions.
 */
const HomePage = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Load both filtered tasks and overall stats from the backend
  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [taskList, taskStats] = await Promise.all([
        fetchTasks(filters),
        fetchTaskStats(),
      ]);
      setTasks(taskList);
      setStats(taskStats);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  // Handles both Create and Edit form submissions
  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        setEditingTask(null);
      } else {
        await createTask(payload);
      }
      await loadData();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  // Toggles a task between Pending and Completed
  const handleToggleStatus = async (task) => {
    setError('');
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await updateTask(task._id, { status: nextStatus });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  // Prompts confirmation before deleting a task
  const handleDeleteTask = async (task) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${task.title}"?`);
    if (!confirmed) return;

    setError('');
    try {
      await deleteTask(task._id);
      if (editingTask && editingTask._id === task._id) {
        setEditingTask(null);
      }
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="container">
      <header className="app-header">
        <h1>Task Manager</h1>
        <p>Organize your tasks, track priorities, and stay on schedule.</p>
      </header>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <StatsCards stats={stats} />

      <div className="main-layout">
        <div className="form-column">
          <TaskForm
            editingTask={editingTask}
            onSubmit={handleFormSubmit}
            onCancelEdit={() => setEditingTask(null)}
            submitting={submitting}
          />
        </div>

        <div className="list-column">
          <FilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
          />
          <TaskList
            tasks={tasks}
            loading={loading}
            onToggleStatus={handleToggleStatus}
            onEdit={(task) => setEditingTask(task)}
            onDelete={handleDeleteTask}
          />
        </div>
      </div>
    </main>
  );
};

export default HomePage;
