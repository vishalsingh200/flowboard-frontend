import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { format, isAfter } from 'date-fns';

const PRIORITY_COLORS = { low: 'var(--green)', medium: 'var(--yellow)', high: '#f97316', critical: 'var(--red)' };
const STATUS_LABELS = { todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' };
const avatarColors = ['#6366f1','#06b6d4','#10b981','#f59e0b','#ec4899'];

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });

  useEffect(() => {
    api.get('/tasks').then(r => {
      setTasks(r.data);
      setFiltered(r.data);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = [...tasks];
    if (filters.status) result = result.filter(t => t.status === filters.status);
    if (filters.priority) result = result.filter(t => t.priority === filters.priority);
    if (filters.search) result = result.filter(t => t.title.toLowerCase().includes(filters.search.toLowerCase()) || t.description?.toLowerCase().includes(filters.search.toLowerCase()));
    setFiltered(result);
  }, [filters, tasks]);

  const handleStatusChange = async (taskId, status) => {
    try {
      const { data } = await api.put(`/tasks/${taskId}`, { status });
      setTasks(t => t.map(task => task._id === taskId ? data : task));
    } catch {}
  };

  if (loading) return (
    <div className="loading-screen" style={{ minHeight: 400 }}>
      <div className="spinner" style={{ width: 32, height: 32 }}></div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">All Tasks</div>
          <div className="page-subtitle">{filtered.length} task{filtered.length !== 1 ? 's' : ''} across all projects</div>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar animate-in">
        <input
          className="form-input"
          placeholder="🔍 Search tasks..."
          style={{ width: 240 }}
          value={filters.search}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
        />
        <select className="filter-select" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select className="filter-select" value={filters.priority} onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}>
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        {(filters.status || filters.priority || filters.search) && (
          <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ status: '', priority: '', search: '' })}>
            ✕ Clear
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state animate-in">
          <div className="empty-icon">⬟</div>
          <div className="empty-title">No tasks found</div>
          <div className="empty-desc">
            {tasks.length === 0 ? 'Create a project and add tasks to get started.' : 'Try adjusting your filters.'}
          </div>
          {tasks.length === 0 && <Link to="/projects" className="btn btn-primary">Go to Projects</Link>}
        </div>
      ) : (
        <div className="card animate-in">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assignee</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task, i) => {
                const isOverdue = task.dueDate && isAfter(new Date(), new Date(task.dueDate)) && task.status !== 'done';
                const assigneeName = task.assignee?.name;
                const assigneeColor = avatarColors[(assigneeName?.charCodeAt(0) || 0) % avatarColors.length];
                return (
                  <tr key={task._id} style={{ animation: `fadeIn 0.3s ease ${i * 0.04}s both` }}>
                    <td>
                      <div style={{ fontWeight: 600, marginBottom: 2, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ color: PRIORITY_COLORS[task.priority], fontSize: 8 }}>●</span>
                        {task.title}
                      </div>
                      {task.description && (
                        <div style={{ fontSize: 12, color: 'var(--text3)' }}>
                          {task.description.slice(0, 55)}{task.description.length > 55 ? '...' : ''}
                        </div>
                      )}
                    </td>
                    <td>
                      {task.project ? (
                        <Link to={`/projects/${task.project._id}`} style={{ textDecoration: 'none' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: task.project.color, display: 'inline-block' }}></span>
                            {task.project.name}
                          </span>
                        </Link>
                      ) : <span style={{ color: 'var(--text3)' }}>—</span>}
                    </td>
                    <td>
                      <select
                        className="filter-select"
                        value={task.status}
                        style={{ fontSize: 12, padding: '4px 8px' }}
                        onChange={e => handleStatusChange(task._id, e.target.value)}
                      >
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                    </td>
                    <td>
                      <span style={{ color: PRIORITY_COLORS[task.priority], fontSize: 13, fontWeight: 600 }}>
                        {task.priority}
                      </span>
                    </td>
                    <td>
                      {task.assignee ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 26, height: 26, borderRadius: '50%', background: assigneeColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: 'white' }}>
                            {assigneeName?.slice(0, 1)}
                          </div>
                          <span style={{ fontSize: 13 }}>{assigneeName}</span>
                        </div>
                      ) : <span style={{ color: 'var(--text3)', fontSize: 12 }}>Unassigned</span>}
                    </td>
                    <td style={{ fontSize: 13, fontFamily: "'Space Mono', monospace", color: isOverdue ? 'var(--red)' : 'var(--text2)' }}>
                      {task.dueDate ? (
                        <span>{isOverdue ? '⚠ ' : ''}{format(new Date(task.dueDate), 'MMM d, yy')}</span>
                      ) : <span style={{ color: 'var(--text3)' }}>—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
