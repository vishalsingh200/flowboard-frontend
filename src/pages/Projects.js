import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

const PROJECT_COLORS = ['#6366f1','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#8b5cf6','#3b82f6'];

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: PROJECT_COLORS[0] });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = () => {
    api.get('/projects').then(r => setProjects(r.data)).finally(() => setLoading(false));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post('/projects', form);
      setProjects(p => [data, ...p]);
      setShowModal(false);
      setForm({ name: '', description: '', color: PROJECT_COLORS[0] });
      toast.success('Project created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.preventDefault();
    if (!window.confirm('Delete this project and all its tasks?')) return;
    try {
      await api.delete(`/projects/${id}`);
      setProjects(p => p.filter(proj => proj._id !== id));
      toast.success('Project deleted');
    } catch (err) {
      toast.error('Failed to delete project');
    }
  };

  const getUserRole = (project) => {
    const m = project.members?.find(m => m.user?._id === user?._id);
    return m?.role || 'member';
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
          <div className="page-title">Projects</div>
          <div className="page-subtitle">{projects.length} workspace{projects.length !== 1 ? 's' : ''}</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state animate-in">
          <div className="empty-icon">◈</div>
          <div className="empty-title">No projects yet</div>
          <div className="empty-desc">Create your first project to get started with your team.</div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>Create Project</button>
        </div>
      ) : (
        <div className="grid-2 stagger-children">
          {projects.map(project => {
            const role = getUserRole(project);
            const initials = project.creator?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
            return (
              <Link
                to={`/projects/${project._id}`}
                key={project._id}
                className="project-card"
                style={{ '--proj-color': `${project.color}18` }}
              >
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div className="flex-between" style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 12, background: `${project.color}22`, border: `2px solid ${project.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                        ◈
                      </div>
                      <div>
                        <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 700 }}>{project.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>
                          by {project.creator?.name}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span className={`badge badge-${role}`}>{role}</span>
                      {role === 'admin' && (
                        <button
                          onClick={(e) => handleDelete(e, project._id)}
                          className="btn btn-sm btn-danger btn-icon"
                          style={{ padding: '4px 8px' }}
                        >✕</button>
                      )}
                    </div>
                  </div>

                  {project.description && (
                    <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 16, lineHeight: 1.6 }}>{project.description}</p>
                  )}

                  <div className="flex-between">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {project.members?.slice(0, 4).map((m, i) => {
                        const colors = ['#6366f1','#06b6d4','#10b981','#f59e0b','#ec4899'];
                        const col = colors[(m.user?.name?.charCodeAt(0) || i) % colors.length];
                        const init = m.user?.name?.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase() || '?';
                        return (
                          <div key={i} className="avatar" title={m.user?.name}
                            style={{ width: 26, height: 26, fontSize: 10, marginLeft: i > 0 ? -6 : 0, background: col, zIndex: 5 - i, border: '2px solid var(--surface)' }}>
                            {init}
                          </div>
                        );
                      })}
                      {project.members?.length > 4 && (
                        <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--surface2)', border: '2px solid var(--surface)', marginLeft: -6, fontSize: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)' }}>
                          +{project.members.length - 4}
                        </div>
                      )}
                      <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 6 }}>
                        {project.members?.length} member{project.members?.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: "'Space Mono', monospace" }}>
                      {format(new Date(project.createdAt), 'MMM d, yyyy')}
                    </span>
                  </div>
                </div>

                {/* Color accent */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${project.color}, transparent)`, borderRadius: '0 0 20px 20px' }}></div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Create Project Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            <div className="modal-title">New Project</div>

            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Project Name</label>
                <input className="form-input" placeholder="e.g. Website Redesign"
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input form-textarea" placeholder="What is this project about?"
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>

              <div className="form-group">
                <label className="form-label">Project Color</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PROJECT_COLORS.map(color => (
                    <button key={color} type="button"
                      onClick={() => setForm(f => ({ ...f, color }))}
                      style={{
                        width: 32, height: 32, borderRadius: 8, background: color,
                        border: form.color === color ? '3px solid white' : '3px solid transparent',
                        cursor: 'pointer', transition: 'all 0.2s',
                        boxShadow: form.color === color ? `0 0 12px ${color}` : 'none'
                      }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
                  {saving ? <><span className="spinner" style={{ width: 14, height: 14 }}></span> Creating...</> : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
