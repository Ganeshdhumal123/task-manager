import React from 'react';

/**
 * Displays summary statistic cards for total, completed, pending, and overdue tasks.
 */
const StatsCards = ({ stats }) => {
  const cards = [
    { label: 'Total Tasks', value: stats.total, className: 'stat-total' },
    { label: 'Completed', value: stats.completed, className: 'stat-completed' },
    { label: 'Pending', value: stats.pending, className: 'stat-pending' },
    { label: 'Overdue', value: stats.overdue, className: 'stat-overdue' },
  ];

  return (
    <section className="stats-grid" aria-label="Task statistics">
      {cards.map((card) => (
        <div key={card.label} className={`stat-card ${card.className}`}>
          <span className="stat-label">{card.label}</span>
          <strong className="stat-value">{card.value}</strong>
        </div>
      ))}
    </section>
  );
};

export default StatsCards;
