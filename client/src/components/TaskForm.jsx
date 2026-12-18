import React, { useState, useEffect } from 'react';

const INITIAL_FORM = {
  title: '',
  description: '',
  priority: 'Medium',
  status: 'Pending',
  dueDate: '',
};

/**
 * Form component used for both creating a new task and editing an existing task.
 */
const TaskForm = ({ editingTask, onSubmit, onCancelEdit, submitting }) => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [validationError, setValidationError] = useState('');

  // Populate form fields when editingTask changes, or reset for new task creation
  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title || '',
        description: editingTask.description || '',
        priority: editingTask.priority || 'Medium',
        status: editingTask.status || 'Pending',
        // Convert ISO date string (YYYY-MM-DDTHH:mm:ss.sssZ) to YYYY-MM-DD for <input type="date">
        dueDate: editingTask.dueDate ? editingTask.dueDate.slice(0, 10) : '',
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setValidationError('');
  }, [editingTask]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationError) {
      setValidationError('');
    }
  };

  /**
   * Validates form inputs before calling the API.
   */
  const validate = () => {
    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      return 'Title is required.';
    }
    if (trimmedTitle.length < 3 || trimmedTitle.length > 100) {
      return 'Title must be between 3 and 100 characters.';
    }
    if (formData.description.trim().length > 500) {
      return 'Description cannot exceed 500 characters.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errorMsg = validate();
    if (errorMsg) {
      setValidationError(errorMsg);
      return;
    }

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      status: formData.status,
      dueDate: formData.dueDate || null,
    };

    const succeeded = await onSubmit(payload);
    // Reset the form only if creating a new task succeeded
    if (succeeded && !editingTask) {
      setFormData(INITIAL_FORM);
    }
  };

  return (
    <form className={`task-form card ${editingTask ? 'is-editing' : ''}`} onSubmit={handleSubmit} noValidate>
      <h2>{editingTask ? 'Edit Task' : 'Add New Task'}</h2>

      {validationError && (
        <div className="alert alert-error" role="alert">
          {validationError}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="task-title">
          Title <span className="required">*</span>
        </label>
        <input
          id="task-title"
          name="title"
          type="text"
          placeholder="e.g., Complete MERN assignment"
          value={formData.title}
          onChange={handleChange}
          maxLength={100}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          name="description"
          rows="3"
          placeholder="Optional details (max 500 characters)..."
          value={formData.description}
          onChange={handleChange}
          maxLength={500}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="task-status">Status</label>
          <select
            id="task-status"
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="task-dueDate">Due Date</label>
          <input
            id="task-dueDate"
            name="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : editingTask ? 'Update Task' : 'Add Task'}
        </button>

        {editingTask && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancelEdit}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TaskForm;
