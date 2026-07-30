import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/api';

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    api
      .getProjects()
      .then(setProjects)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await api.createProject({ name, description, startDate, endDate });
    setName('');
    setDescription('');
    setStartDate('');
    setEndDate('');
    setShowForm(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project and all its tasks?')) return;
    await api.deleteProject(id);
    load();
  };

  if (loading) return <div className="center-screen">Loading projects...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Your Projects</h1>
        <button className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Cancel' : '+ New Project'}
        </button>
      </div>

      {showForm && (
        <form className="card form-card" onSubmit={handleCreate}>
          <label>Project Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
          <label>Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          <div className="form-row">
            <div>
              <label>Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <label>End Date</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <button className="btn-primary" type="submit">
            Create Project
          </button>
        </form>
      )}

      <div className="project-grid">
        {projects.length === 0 && <p className="empty-state">No projects yet. Create your first one!</p>}
        {projects.map((p) => (
          <div className="card project-card" key={p._id}>
            <Link to={`/projects/${p._id}`} className="project-card-title">
              {p.name}
            </Link>
            <p className="project-desc">{p.description || 'No description'}</p>
            <div className="project-meta">
              <span>Owner: {p.owner?.name}</span>
              <span>{p.members?.length || 0} member(s)</span>
            </div>
            <div className="project-actions">
              <Link className="btn-secondary" to={`/projects/${p._id}`}>
                Open Board
              </Link>
              <button className="btn-danger" onClick={() => handleDelete(p._id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
