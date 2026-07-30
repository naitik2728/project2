import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/api';
import KanbanBoard from './KanbanBoard';
import GanttChart from './GanttChart';
import Analytics from './Analytics';
import Members from './Members';

const TABS = ['Board', 'Gantt Chart', 'Analytics', 'Members'];

export default function ProjectBoard() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState('Board');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    const [proj, tsk] = await Promise.all([api.getProject(id), api.getTasks(id)]);
    setProject(proj);
    setTasks(tsk);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line
  }, [id]);

  if (loading) return <div className="center-screen">Loading project...</div>;
  if (!project) return <div className="center-screen">Project not found.</div>;

  return (
    <div className="page">
      <div className="board-header">
        <div>
          <Link to="/" className="back-link">
            ← All projects
          </Link>
          <h1>{project.name}</h1>
          <p className="project-desc">{project.description}</p>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t}
            className={`tab ${activeTab === t ? 'tab-active' : ''}`}
            onClick={() => setActiveTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {activeTab === 'Board' && (
        <KanbanBoard project={project} tasks={tasks} onTasksChange={setTasks} refreshTasks={loadAll} />
      )}
      {activeTab === 'Gantt Chart' && <GanttChart tasks={tasks} project={project} />}
      {activeTab === 'Analytics' && <Analytics projectId={id} tasks={tasks} />}
      {activeTab === 'Members' && <Members project={project} onUpdate={loadAll} />}
    </div>
  );
}
