import React, { useMemo } from 'react';

const STATUS_COLORS = {
  todo: '#90a4ae',
  'in-progress': '#42a5f5',
  review: '#ffa726',
  done: '#66bb6a'
};

const DAY_MS = 24 * 60 * 60 * 1000;

export default function GanttChart({ tasks, project }) {
  const timedTasks = tasks.filter((t) => t.startDate || t.dueDate);

  const { rangeStart, rangeEnd, totalDays } = useMemo(() => {
    const dates = [];
    timedTasks.forEach((t) => {
      if (t.startDate) dates.push(new Date(t.startDate));
      if (t.dueDate) dates.push(new Date(t.dueDate));
    });
    if (project.startDate) dates.push(new Date(project.startDate));
    if (project.endDate) dates.push(new Date(project.endDate));

    if (dates.length === 0) {
      const now = new Date();
      return { rangeStart: now, rangeEnd: new Date(now.getTime() + 30 * DAY_MS), totalDays: 30 };
    }

    const min = new Date(Math.min(...dates));
    const max = new Date(Math.max(...dates));
    min.setDate(min.getDate() - 1);
    max.setDate(max.getDate() + 2);
    const days = Math.max(7, Math.ceil((max - min) / DAY_MS));
    return { rangeStart: min, rangeEnd: max, totalDays: days };
  }, [timedTasks, project]);

  const dayWidth = 32; // px per day
  const chartWidth = totalDays * dayWidth;

  const dayLabels = useMemo(() => {
    const labels = [];
    for (let i = 0; i < totalDays; i++) {
      const d = new Date(rangeStart.getTime() + i * DAY_MS);
      labels.push(d);
    }
    return labels;
  }, [rangeStart, totalDays]);

  const offsetFor = (date) => Math.round((new Date(date) - rangeStart) / DAY_MS) * dayWidth;

  if (timedTasks.length === 0) {
    return (
      <div className="card">
        <p className="empty-state">
          No tasks with start/due dates yet. Add dates to your tasks to see them on the Gantt chart.
        </p>
      </div>
    );
  }

  return (
    <div className="card gantt-wrapper">
      <h3>Gantt Chart - Project Timeline</h3>
      <div className="gantt-scroll">
        <div className="gantt-chart" style={{ width: chartWidth + 220 }}>
          <div className="gantt-header-row">
            <div className="gantt-task-label-header">Task</div>
            <div className="gantt-timeline-header" style={{ width: chartWidth }}>
              {dayLabels.map((d, i) => (
                <div key={i} className="gantt-day-cell" style={{ width: dayWidth }}>
                  {d.getDate() === 1 || i === 0 ? d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : d.getDate()}
                </div>
              ))}
            </div>
          </div>

          {timedTasks.map((t) => {
            const start = t.startDate ? new Date(t.startDate) : new Date(t.dueDate);
            const end = t.dueDate ? new Date(t.dueDate) : new Date(t.startDate);
            const left = offsetFor(start);
            const width = Math.max(dayWidth, offsetFor(end) - offsetFor(start) + dayWidth);
            return (
              <div className="gantt-row" key={t._id}>
                <div className="gantt-task-label" title={t.title}>
                  {t.title}
                </div>
                <div className="gantt-timeline-row" style={{ width: chartWidth }}>
                  <div
                    className="gantt-bar"
                    style={{
                      left,
                      width,
                      background: STATUS_COLORS[t.status] || '#999'
                    }}
                    title={`${t.title}: ${start.toLocaleDateString()} → ${end.toLocaleDateString()}`}
                  >
                    <span className="gantt-bar-label">{t.title}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="gantt-legend">
        {Object.entries(STATUS_COLORS).map(([status, color]) => (
          <span key={status} className="legend-item">
            <span className="legend-dot" style={{ background: color }} /> {status}
          </span>
        ))}
      </div>
    </div>
  );
}
