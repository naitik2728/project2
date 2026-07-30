import React, { useEffect, useState } from 'react';
import { api } from '../api/api';

function toDateInput(d) {
  if (!d) return '';
  return new Date(d).toISOString().slice(0, 10);
}

export default function TaskModal({ project, task, initialStatus, onClose, onSaved }) {
  const isEdit = !!task;
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [status, setStatus] = useState(task?.status || initialStatus || 'todo');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [assignedTo, setAssignedTo] = useState(task?.assignedTo?._id || '');
  const [startDate, setStartDate] = useState(toDateInput(task?.startDate));
  const [dueDate, setDueDate] = useState(toDateInput(task?.dueDate));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (isEdit) {
      api.getComments(task._id).then(setComments);
    }
    // eslint-disable-next-line
  }, []);

  const memberOptions = [project.owner, ...(project.members || [])].filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { title, description, status, priority, assignedTo: assignedTo || null, startDate, dueDate };
      if (isEdit) {
        await api.updateTask(task._id, payload);
      } else {
        await api.createTask({ ...payload, project: project._id });
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    await api.deleteTask(task._id);
    onSaved();
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const c = await api.addComment(task._id, newComment.trim());
    setComments((prev) => [...prev, c]);
    setNewComment('');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEdit ? 'Edit Task' : 'New Task'}</h3>
          <button className="btn-ghost" onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="error-banner">{error}</div>}

          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />

          <label>Description</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />

          <div className="form-row">
            <div>
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <label>Assigned To</label>
          <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
            <option value="">Unassigned</option>
            {memberOptions.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name}
              </option>
            ))}
          </select>

          <div className="form-row">
            <div>
              <label>Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label>Due Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>

          <div className="modal-actions">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Task'}
            </button>
            {isEdit && (
              <button type="button" className="btn-danger" onClick={handleDelete}>
                Delete Task
              </button>
            )}
          </div>
        </form>

        {isEdit && (
          <div className="comments-section">
            <h4>Comments</h4>
            <div className="comments-list">
              {comments.length === 0 && <p className="empty-state">No comments yet.</p>}
              {comments.map((c) => (
                <div className="comment" key={c._id}>
                  <span className="assignee-chip" style={{ background: c.author.avatarColor }}>
                    {c.author.name.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <div className="comment-meta">
                      <strong>{c.author.name}</strong>
                      <span>{new Date(c.createdAt).toLocaleString()}</span>
                    </div>
                    <p>{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <form className="comment-form" onSubmit={handleAddComment}>
              <input
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <button className="btn-secondary" type="submit">
                Post
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
