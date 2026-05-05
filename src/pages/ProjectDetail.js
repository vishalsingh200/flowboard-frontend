import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { format, isAfter } from 'date-fns';

const STATUSES = [
  { key: 'todo', label: 'To Do', icon: '○', color: 'var(--text2)' },
  { key: 'in-progress', label: 'In Progress', icon: '◎', color: 'var(--cyan)' },
  { key: 'done', label: 'Done', icon: '●', color: 'var(--green)' },
];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];
const PRIORITY_COLORS = { low: 'var(--green)', medium: 'var(--yellow)', high: '#f97316', critical: 'var(--red)' };
const avatarColors = ['#6366f1','#06b6d4','#10b981','#f59e0b','#ec4899'];

function Avatar({ name, size = 28 }) {
  const initials = name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
  const bg = avatarColors[(name?.charCodeAt(0) || 0) % avatarColors.length];
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.36, fontWeight: 700, color: 'white', flexShrink: 0, fontFamily: "'Syne', sans-serif" }}>
      {initials}
    </div>
  );
}

function TaskCard({ task, onUpdate, onDelete, isAdmin, members }) {
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState({ status: task.status, priority: task.priority, title: task.title, description: task.description, assignee: task.assignee?._id || '', dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '' });
  const [saving, setSaving] = useState(false);

  const isOverdue = task.dueDate && isAfter(new Date(), new Date(task.dueDate)) && task.status !== 'done';

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put(`/tasks/${task._id}`, form);
      onUpdate(data);
      setShowEdit(false);
      toast.success('Task updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${task._id}`);
      onDelete(task._id);
      toast.success('Task deleted');
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  return (
    <>
      <div className="task-card" style={{ '--priority-color': PRIORITY_COLORS[task.priority] }} onClick={() => setShowEdit(true)}>
        <div className="task-card-title">{task.title}</div>
        {task.description && <div className="task-card-desc truncate">{task.description}</div>}
        <div className="task-card-footer">
          <span className={`badge badge-${task.priority}`}>{task.priority}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {task.dueDate && (
              <span style={{ fontSize: 11, color: isOverdue ? 'var(--red)' : 'var(--text3)', fontFamily: "'Space Mono', monospace" }}>
                {isOverdue ? '⚠ ' : ''}{format(new Date(task.dueDate), 'MMM d')}
              </span>
            )}
            {task.assignee && <Avatar name={task.assignee.name} size={22} />}
          </div>
        </div>
      </div>

      {showEdit && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowEdit(false)}>
          <div className="modal">
            <button className="modal-close" onClick={() => setShowEdit(false)}>✕</button>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <div className="modal-title" style={{ margin: 0 }}>Edit Task</div>
              {isAdmin && <button className="btn btn-sm btn-danger" onClick={handleDelete}>Delete</button>}
            </div>

            {isAdmin && (
              <div className="form-group">
                <label className="form-label">Title</label>
                <input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              </div>
            )}
            {isAdmin && (
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input form-textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              {isAdmin && (
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-input" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                    {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              )}
              {isAdmin && (
                <div className="form-group">
                  <label className="form-label">Assignee</label>
                  <select className="form-input" value={form.assignee} onChange={e => setForm(f => ({ ...f, assignee: e.target.value }))}>
                    <option value="">Unassigned</option>
                    {members?.map(m => <option key={m.user?._id} value={m.user?._id}>{m.user?.name}</option>)}
                  </select>
                </div>
              )}
              {isAdmin && (
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input type="date" className="form-input" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button className="btn btn-ghost" onClick={() => setShowEdit(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
                {saving ? <><span className="spinner" style={{ width: 14, height: 14 }}></span> Saving...</> : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('kanban');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '', assignee: '' });
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('member');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/tasks?projectId=${id}`)
    ]).then(([p, t]) => {
      setProject(p.data);
      setTasks(t.data);
    }).catch(() => {
      toast.error('Project not found');
      navigate('/projects');
    }).finally(() => setLoading(false));
  }, [id]);

  const isAdmin = project?.members?.some(m => m.user?._id === user?._id && m.role === 'admin');

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/tasks', { ...taskForm, project: id });
      setTasks(t => [data, ...t]);
      setShowTaskModal(false);
      setTaskForm({ title: '', description: '', priority: 'medium', dueDate: '', assignee: '' });
      toast.success('Task created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post(`/projects/${id}/members`, { email: memberEmail, role: memberRole });
      setProject(data);
      setMemberEmail('');
      toast.success('Member added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      const { data } = await api.delete(`/projects/${id}/members/${userId}`);
      setProject(data);
      toast.success('Member removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member');
    }
  };

  const updateTask = (updated) => setTasks(t => t.map(task => task._id === updated._id ? updated : task));
  const deleteTask = (taskId) => setTasks(t => t.filter(task => task._id !== taskId));

  if (loading) return (
    <div className="loading-screen" style={{ minHeight: 400 }}>
      <div className="spinner" style={{ width: 32, height: 32 }}></div>
    </div>
  );

  const tasksByStatus = (status) => tasks.filter(t => t.status === status);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28, animation: 'fadeIn 0.4s ease' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: `${project.color}22`, border: `2px solid ${project.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>◈</div>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800 }}>{project.name}</div>
              {project.description && <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>{project.description}</div>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {isAdmin && <button className="btn btn-ghost" onClick={() => setShowMemberModal(true)}>⊕ Members</button>}
            {isAdmin && <button className="btn btn-primary" onClick={() => setShowTaskModal(true)}>+ Task</button>}
          </div>
        </div>

        {/* Stats bar */}
        <div style={{ display: 'flex', gap: 20, padding: '12px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', marginTop: 16 }}>
          {STATUSES.map(s => (
            <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <span style={{ color: s.color }}>{s.icon}</span>
              <span style={{ fontFamily: "'Space Mono', monospace", color: s.color }}>{tasksByStatus(s.key).length}</span>
              <span style={{ color: 'var(--text3)' }}>{s.label}</span>
            </div>
          ))}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <span style={{ color: 'var(--text3)' }}>Members:</span>
            <div style={{ display: 'flex', gap: 4 }}>
              {project.members?.slice(0, 5).map((m, i) => (
                <div key={i} title={`${m.user?.name} (${m.role})`} style={{ width: 26, height: 26, borderRadius: '50%', background: `${avatarColors[(m.user?.name?.charCodeAt(0) || i) % avatarColors.length]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: 'white', border: '2px solid var(--bg)', marginLeft: i > 0 ? -6 : 0 }}>
                  {m.user?.name?.slice(0, 1).toUpperCase()}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'var(--surface)', borderRadius: 12, padding: 4, width: 'fit-content' }}>
        {[{ id: 'kanban', label: '⬡ Kanban' }, { id: 'list', label: '⬟ List' }, { id: 'members', label: '◈ Members' }].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{ padding: '8px 16px', borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 500, transition: 'all 0.2s', fontFamily: "'DM Sans', sans-serif", background: activeTab === tab.id ? 'var(--accent)' : 'transparent', color: activeTab === tab.id ? 'white' : 'var(--text2)' }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Kanban View */}
      {activeTab === 'kanban' && (
        <div className="kanban-board animate-in">
          {STATUSES.map(status => (
            <div key={status.key} className="kanban-col">
              <div className="kanban-col-header">
                <div className="kanban-col-title">
                  <span style={{ color: status.color }}>{status.icon}</span>
                  {status.label}
                </div>
                <span className="kanban-count">{tasksByStatus(status.key).length}</span>
              </div>
              <div className="kanban-tasks">
                {tasksByStatus(status.key).map(task => (
                  <TaskCard key={task._id} task={task} onUpdate={updateTask} onDelete={deleteTask} isAdmin={isAdmin} members={project.members} />
                ))}
                {tasksByStatus(status.key).length === 0 && (
                  <div style={{ textAlign: 'center', padding: '24px 16px', color: 'var(--text3)', fontSize: 12, border: '1px dashed var(--border)', borderRadius: 10 }}>
                    No tasks here
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List View */}
      {activeTab === 'list' && (
        <div className="card animate-in">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task</th><th>Status</th><th>Priority</th><th>Assignee</th><th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr key={task._id} style={{ cursor: 'pointer' }}>
                  <td>
                    <div style={{ fontWeight: 600, marginBottom: 2 }}>{task.title}</div>
                    {task.description && <div style={{ fontSize: 12, color: 'var(--text3)' }}>{task.description.slice(0, 60)}{task.description.length > 60 ? '...' : ''}</div>}
                  </td>
                  <td><span className={`badge badge-${task.status}`}>{task.status}</span></td>
                  <td><span style={{ color: PRIORITY_COLORS[task.priority], fontSize: 13 }}>● {task.priority}</span></td>
                  <td>
                    {task.assignee ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar name={task.assignee.name} size={24} />
                        <span style={{ fontSize: 13 }}>{task.assignee.name}</span>
                      </div>
                    ) : <span style={{ color: 'var(--text3)', fontSize: 12 }}>Unassigned</span>}
                  </td>
                  <td style={{ fontSize: 13, color: task.dueDate && isAfter(new Date(), new Date(task.dueDate)) && task.status !== 'done' ? 'var(--red)' : 'var(--text2)', fontFamily: "'Space Mono', monospace" }}>
                    {task.dueDate ? format(new Date(task.dueDate), 'MMM d, yyyy') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tasks.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">⬟</div>
              <div className="empty-title">No tasks</div>
              {isAdmin && <button className="btn btn-primary" onClick={() => setShowTaskModal(true)}>Create First Task</button>}
            </div>
          )}
        </div>
      )}

      {/* Members View */}
      {activeTab === 'members' && (
        <div className="animate-in">
          <div className="card">
            <div className="flex-between" style={{ marginBottom: 20 }}>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 16 }}>Team Members ({project.members?.length})</h3>
              {isAdmin && <button className="btn btn-primary btn-sm" onClick={() => setShowMemberModal(true)}>+ Add Member</button>}
            </div>
            {project.members?.map(m => (
              <div key={m.user?._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar name={m.user?.name} size={36} />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{m.user?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text3)' }}>{m.user?.email}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className={`badge badge-${m.role}`}>{m.role}</span>
                  {isAdmin && m.user?._id !== project.creator?._id && (
                    <button className="btn btn-sm btn-danger" onClick={() => handleRemoveMember(m.user?._id)}>Remove</button>
                  )}
                  {m.user?._id === project.creator?._id && (
                    <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: "'Space Mono', monospace" }}>CREATOR</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowTaskModal(false)}>
          <div className="modal">
            <button className="modal-close" onClick={() => setShowTaskModal(false)}>✕</button>
            <div className="modal-title">New Task</div>
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input className="form-input" placeholder="Task title..." value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input form-textarea" placeholder="Task details..." value={taskForm.description} onChange={e => setTaskForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-input" value={taskForm.priority} onChange={e => setTaskForm(f => ({ ...f, priority: e.target.value }))}>
                    {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Assignee</label>
                  <select className="form-input" value={taskForm.assignee} onChange={e => setTaskForm(f => ({ ...f, assignee: e.target.value }))}>
                    <option value="">Unassigned</option>
                    {project.members?.map(m => <option key={m.user?._id} value={m.user?._id}>{m.user?.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input type="date" className="form-input" value={taskForm.dueDate} onChange={e => setTaskForm(f => ({ ...f, dueDate: e.target.value }))} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
                  {saving ? <><span className="spinner" style={{ width: 14, height: 14 }}></span> Creating...</> : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showMemberModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowMemberModal(false)}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <button className="modal-close" onClick={() => setShowMemberModal(false)}>✕</button>
            <div className="modal-title">Add Member</div>
            <form onSubmit={handleAddMember}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" placeholder="team@company.com" value={memberEmail} onChange={e => setMemberEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-input" value={memberRole} onChange={e => setMemberRole(e.target.value)}>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowMemberModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
                  {saving ? 'Adding...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
