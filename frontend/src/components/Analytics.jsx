import React, { useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer
} from 'recharts';
import { api } from '../api/api';

const STATUS_COLORS = {
  todo: '#90a4ae',
  'in-progress': '#42a5f5',
  review: '#ffa726',
  done: '#66bb6a'
};

const PRIORITY_COLORS = {
  low: '#4caf50',
  medium: '#2196f3',
  high: '#ff9800',
  urgent: '#f44336'
};

export default function Analytics({ projectId }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.getAnalytics(projectId).then(setData);
  }, [projectId]);

  if (!data) return <div className="center-screen">Loading analytics...</div>;

  const statusData = Object.entries(data.statusCounts).map(([status, value]) => ({
    name: status,
    value
  }));
  const priorityData = Object.entries(data.priorityCounts).map(([priority, value]) => ({
    name: priority,
    value
  }));
  const assigneeData = Object.entries(data.perAssignee).map(([name, val]) => ({
    name,
    total: val.total,
    done: val.done
  }));

  return (
    <div className="analytics-grid">
      <div className="card stat-card">
        <span className="stat-value">{data.total}</span>
        <span className="stat-label">Total Tasks</span>
      </div>
      <div className="card stat-card">
        <span className="stat-value">{data.completionRate}%</span>
        <span className="stat-label">Completion Rate</span>
      </div>
      <div className="card stat-card">
        <span className="stat-value" style={{ color: data.overdue > 0 ? '#f44336' : '#66bb6a' }}>
          {data.overdue}
        </span>
        <span className="stat-label">Overdue Tasks</span>
      </div>

      <div className="card chart-card">
        <h4>Tasks by Status</h4>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={90} label>
              {statusData.map((entry, i) => (
                <Cell key={i} fill={STATUS_COLORS[entry.name] || '#999'} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="card chart-card">
        <h4>Tasks by Priority</h4>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={priorityData} dataKey="value" nameKey="name" outerRadius={90} label>
              {priorityData.map((entry, i) => (
                <Cell key={i} fill={PRIORITY_COLORS[entry.name] || '#999'} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="card chart-card chart-card-wide">
        <h4>Workload by Team Member</h4>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={assigneeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="total" fill="#42a5f5" name="Total Tasks" />
            <Bar dataKey="done" fill="#66bb6a" name="Completed" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
