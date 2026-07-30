import React from 'react';

const PRIORITY_COLORS = {
  low: '#4caf50',
  medium: '#2196f3',
  high: '#ff9800',
  urgent: '#f44336'
};

export default function TaskCard({ task, onDragStart, onClick }) {
  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <div
      className={`task-card ${isOverdue ? 'task-overdue' : ''}`}
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
    >
      <div className="task-card-top">
        <span
          className="priority-dot"
          style={{ background: PRIORITY_COLORS[task.priority] || '#999' }}
          title={`Priority: ${task.priority}`}
        />
        <h4>{task.title}</h4>
      </div>
      {task.description && <p className="task-card-desc">{task.description.slice(0, 80)}</p>}
      <div className="task-card-footer">
        {task.dueDate && (
          <span className={`due-date ${isOverdue ? 'overdue-text' : ''}`}>
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
        {task.assignedTo && (
          <span className="assignee-chip" style={{ background: task.assignedTo.avatarColor }}>
            {task.assignedTo.name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
}
