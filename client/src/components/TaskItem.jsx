import React from 'react';

/**
 * Checks whether a Pending task has a due date strictly before today (UTC).
 */
const isTaskOverdue = (task) => {
  if (task.status !== 'Pending' || !task.dueDate) {
    return false;
  }
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return new Date(task.dueDate) < today;
};

/**
 * Formats an ISO date string into a readable date without shifting UTC day.
 */
const formatDueDate = (isoDate) => {
  if (!isoDate) return '';
  return isoDate.slice(0, 10);
};

/**
 * Renders a single task card with toggle complete, edit, and delete actions.
 */
const TaskItem = ({ task, onToggleStatus, onEdit, onDelete }) => {
  const isCompleted = task.status === 'Completed';
  const overdue = isTaskOverdue(task);

  return (
    <article
      className={`task-item card ${isCompleted ? 'task-completed' : ''} ${
        overdue ? 'task-overdue' : ''
      }`}
    >
      <div className="task-header">
        <div className="task-title-wrap">
          <h3 className="task-title">{task.title}</h3>
          <div className="task-badges">
            <span className={`badge priority-${task.priority.toLowerCase()}`}>
              {task.priority}
            </span>
            <span className={`badge status-${task.status.toLowerCase()}`}>
              {task.status}
            </span>
            {overdue && <span className="badge badge-overdue">Overdue</span>}
          </div>
        </div>
      </div>

      {task.description && <p className="task-description">{task.description}</p>}

      <div className="task-meta">
        {task.dueDate && <span>Due: {formatDueDate(task.dueDate)}</span>}
        <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className={`btn ${isCompleted ? 'btn-secondary' : 'btn-success'}`}
          onClick={() => onToggleStatus(task)}
        >
          {isCompleted ? 'Mark Pending' : 'Mark Complete'}
        </button>
        <button type="button" className="btn btn-outline" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button type="button" className="btn btn-danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </article>
  );
};

export default TaskItem;
