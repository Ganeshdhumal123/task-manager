import React from 'react';
import TaskItem from './TaskItem';

/**
 * Renders the list of tasks, or loading / empty state messages.
 */
const TaskList = ({ tasks, loading, onToggleStatus, onEdit, onDelete }) => {
  if (loading) {
    return <p className="status-message">Loading tasks...</p>;
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state card">
        <p>No tasks found. Add a new task or adjust your filters.</p>
      </div>
    );
  }

  return (
    <section className="task-list" aria-label="Task list">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onToggleStatus={onToggleStatus}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
};

export default TaskList;
