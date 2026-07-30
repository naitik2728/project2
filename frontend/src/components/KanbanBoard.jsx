import React, { useState } from 'react';
import { api } from '../api/api';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';

const COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'review', label: 'Review' },
  { key: 'done', label: 'Done' }
];

export default function KanbanBoard({ project, tasks, onTasksChange, refreshTasks }) {
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [modalTask, setModalTask] = useState(null); // null = closed, 'new' = creating, or task object
  const [newTaskColumn, setNewTaskColumn] = useState('todo');

  const tasksByStatus = (status) =>
    tasks.filter((t) => t.status === status).sort((a, b) => a.order - b.order);

  const handleDragStart = (taskId) => setDraggedTaskId(taskId);

  const handleDrop = async (status) => {
    if (!draggedTaskId) return;
    const targetTasks = tasksByStatus(status);
    const newOrder = targetTasks.length;

    // Optimistic UI update
    const updated = tasks.map((t) =>
      t._id === draggedTaskId ? { ...t, status, order: newOrder } : t
    );
    onTasksChange(updated);
    setDraggedTaskId(null);

    try {
      await api.moveTask(draggedTaskId, { status, order: newOrder });
    } catch (err) {
      refreshTasks();
    }
  };

  const openNewTask = (columnKey) => {
    setNewTaskColumn(columnKey);
    setModalTask('new');
  };

  const handleSaved = () => {
    setModalTask(null);
    refreshTasks();
  };

  return (
    <div className="kanban-board">
      {COLUMNS.map((col) => (
        <div
          key={col.key}
          className="kanban-column"
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => handleDrop(col.key)}
        >
          <div className="kanban-column-header">
            <span>{col.label}</span>
            <span className="count-badge">{tasksByStatus(col.key).length}</span>
          </div>
          <div className="kanban-column-body">
            {tasksByStatus(col.key).map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onDragStart={() => handleDragStart(task._id)}
                onClick={() => setModalTask(task)}
              />
            ))}
          </div>
          <button className="btn-add-task" onClick={() => openNewTask(col.key)}>
            + Add task
          </button>
        </div>
      ))}

      {modalTask && (
        <TaskModal
          project={project}
          task={modalTask === 'new' ? null : modalTask}
          initialStatus={newTaskColumn}
          onClose={() => setModalTask(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
