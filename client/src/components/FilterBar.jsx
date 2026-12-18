import React from 'react';

/**
 * FilterBar lets the user search by title and filter by status and priority.
 */
const FilterBar = ({ filters, onFilterChange, onResetFilters }) => {
  const hasActiveFilters = Boolean(filters.search || filters.status || filters.priority);

  return (
    <section className="filter-bar" aria-label="Filter tasks">
      <div className="filter-group filter-search">
        <label htmlFor="search-input">Search</label>
        <input
          id="search-input"
          type="text"
          placeholder="Search tasks by title..."
          value={filters.search}
          onChange={(e) => onFilterChange('search', e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="status-filter">Status</label>
        <select
          id="status-filter"
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="priority-filter">Priority</label>
        <select
          id="priority-filter"
          value={filters.priority}
          onChange={(e) => onFilterChange('priority', e.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>

      {hasActiveFilters && (
        <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
          Clear Filters
        </button>
      )}
    </section>
  );
};

export default FilterBar;
