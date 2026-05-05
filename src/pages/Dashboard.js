import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { format, isAfter } from 'date-fns';

const priorityColor = { low: 'var(--green)', medium: 'var(--yellow)', high: 'var(--red)', critical: 'var(--red)' };
const statusLabel = { todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' };
const avatarColors = [
  'linear-gradient(135deg, #6366f1, #8b5cf6)',
  'linear-gradient(135deg, #06b6d4, #3b82f6)',
  'linear-gradient(135deg, #10b981, #059669)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
  'linear-gradient(135deg, #ec4899, #8b5cf6)',
];

function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!value) return;
    let start = 0;
    const step = Math.ceil(value / 25);
    const timer = setInterval(() => {
      start = Math.min(start + step, value);
      setDisplay(start);
      if (start >= value) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [value]);
  return display;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading-screen" style={{ minHeight: 400 }}>
      <div className="spinner" style={{ width: 32, height: 32 }}></div>
      <div className="loading-text">LOADING DASHBOARD...</div>
    </div>
  );

  const completionRate = stats?.totalTasks ? Math.round((stats.byStatus.done / stats.totalTasks) * 100) : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            <span style={{ background: 'linear-gradient(135deg, var(--accent3), var(--cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {user?.name?.split(' ')[0]}
            </span>
          </div>
          <div className="page-subtitle">Here's what's happening across your teams</div>
        </div>
        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: 'var(--text3)', textAlign: 'right' }}>
          {format(new Date(), 'EEEE, MMM d')}<br />
          <span style={{ color: 'var(--accent2)' }}>{format(new Date(), 'yyyy')}</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid-stats stagger-children" style={{ marginBottom: 28 }}>
        <div className="stat-card" style={{ '--accent-color': 'rgba(99,102,241,0.15)' }}>
          <div className="stat-icon">⬡</div>
          <div className="stat-number"><AnimatedNumber value={stats?.totalTasks || 0} /></div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'rgba(16,185,129,0.15)' }}>
          <div className="stat-icon" style={{ color: 'var(--green)' }}>✓</div>
          <div className="stat-number" style={{ color: 'var(--green)' }}><AnimatedNumber value={stats?.byStatus?.done || 0} /></div>
          <div className="stat-label">Completed</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'rgba(6,182,212,0.15)' }}>
          <div className="stat-icon" style={{ color: 'var(--cyan)' }}>◎</div>
          <div className="stat-number" style={{ color: 'var(--cyan)' }}><AnimatedNumber value={stats?.byStatus?.['in-progress'] || 0} /></div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'rgba(239,68,68,0.15)' }}>
          <div className="stat-icon" style={{ color: 'var(--red)' }}>⚠</div>
          <div className="stat-number" style={{ color: 'var(--red)' }}><AnimatedNumber value={stats?.overdue || 0} /></div>
          <div className="stat-label">Overdue</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'rgba(245,158,11,0.15)' }}>
          <div className="stat-icon" style={{ color: 'var(--yellow)' }}>◈</div>
          <div className="stat-number" style={{ color: 'var(--yellow)' }}><AnimatedNumber value={stats?.totalProjects || 0} /></div>
          <div className="stat-label">Projects</div>
        </div>
        <div className="stat-card" style={{ '--accent-color': 'rgba(236,72,153,0.15)' }}>
          <div className="stat-icon" style={{ color: 'var(--pink)' }}>⬟</div>
          <div className="stat-number" style={{ color: 'var(--pink)' }}><AnimatedNumber value={stats?.myTasks || 0} /></div>
          <div className="stat-label">My Tasks</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Status Breakdown */}
        <div className="card animate-in" style={{ animationDelay: '0.1s' }}>
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, marginBottom: 20 }}>Status Breakdown</h3>

          {[
            { key: 'todo', label: 'To Do', color: 'var(--text2)', icon: '○' },
            { key: 'in-progress', label: 'In Progress', color: 'var(--cyan)', icon: '◎' },
            { key: 'done', label: 'Done', color: 'var(--green)', icon: '●' },
          ].map(({ key, label, color, icon }) => {
            const count = stats?.byStatus?.[key] || 0;
            const pct = stats?.totalTasks ? Math.round((count / stats.totalTasks) * 100) : 0;
            return (
              <div key={key} style={{ marginBottom: 16 }}>
                <div className="flex-between" style={{ marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {icon} {label}
                  </span>
                  <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: 'var(--text2)' }}>
                    {count} <span style={{ color: 'var(--text3)' }}>/ {pct}%</span>
                  </span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: color }}></div>
                </div>
              </div>
            );
          })}

          <div style={{ marginTop: 20, padding: '12px 16px', background: 'var(--bg3)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>Overall Completion</span>
            <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 24, fontWeight: 800, background: 'linear-gradient(135deg, var(--green), var(--cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {completionRate}%
            </span>
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="card animate-in" style={{ animationDelay: '0.15s' }}>
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, marginBottom: 20 }}>Priority Distribution</h3>
          {[
            { key: 'critical', label: 'Critical', color: 'var(--red)' },
            { key: 'high', label: 'High', color: '#f97316' },
            { key: 'medium', label: 'Medium', color: 'var(--yellow)' },
            { key: 'low', label: 'Low', color: 'var(--green)' },
          ].map(({ key, label, color }) => {
            const count = stats?.byPriority?.[key] || 0;
            const pct = stats?.totalTasks ? Math.round((count / stats.totalTasks) * 100) : 0;
            return (
              <div key={key} style={{ marginBottom: 16 }}>
                <div className="flex-between" style={{ marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color }}>{label}</span>
                  <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12, color: 'var(--text2)' }}>{count}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: color }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 20 }}>
        {/* Recent Tasks */}
        <div className="card animate-in" style={{ animationDelay: '0.2s' }}>
          <div className="flex-between" style={{ marginBottom: 20 }}>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 16 }}>Recent Tasks</h3>
            <Link to="/tasks" style={{ fontSize: 12, color: 'var(--accent2)', textDecoration: 'none' }}>View all →</Link>
          </div>
          {stats?.recentTasks?.length === 0 && (
            <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text3)', fontSize: 13 }}>No tasks yet</div>
          )}
          {stats?.recentTasks?.map(task => (
            <div key={task._id} className="task-card" style={{ marginBottom: 10, '--priority-color': priorityColor[task.priority] }}>
              <div className="flex-between" style={{ marginBottom: 6 }}>
                <div className="task-card-title" style={{ margin: 0, flex: 1, marginRight: 12 }}>{task.title}</div>
                <span className={`badge badge-${task.status}`}>{statusLabel[task.status]}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                {task.project && (
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: task.project.color, display: 'inline-block', marginRight: 4 }}></span>
                    {task.project.name}
                  </span>
                )}
                {task.dueDate && (
                  <span style={{ fontSize: 11, color: isAfter(new Date(), new Date(task.dueDate)) && task.status !== 'done' ? 'var(--red)' : 'var(--text3)' }}>
                    Due {format(new Date(task.dueDate), 'MMM d')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Tasks per User */}
        <div className="card animate-in" style={{ animationDelay: '0.25s' }}>
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, marginBottom: 20 }}>Team Workload</h3>
          {stats?.tasksByUser?.length === 0 && (
            <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text3)', fontSize: 13 }}>No assigned tasks</div>
          )}
          {stats?.tasksByUser?.slice(0, 6).map((entry, i) => {
            const grad = avatarColors[(entry.user?.name?.charCodeAt(0) || 0) % avatarColors.length];
            const initials = entry.user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
            const pct = stats.totalTasks ? Math.round((entry.count / stats.totalTasks) * 100) : 0;
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div className="avatar" style={{ background: grad, width: 32, height: 32, fontSize: 11 }}>{initials}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{entry.user?.name}</span>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 11, color: 'var(--text2)' }}>
                      {entry.done}/{entry.count}
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: 4 }}>
                    <div className="progress-fill" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
