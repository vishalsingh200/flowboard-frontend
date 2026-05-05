import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome aboard 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{
          position: 'absolute', top: -1, right: -1,
          width: 80, height: 80, overflow: 'hidden', borderRadius: '0 20px 0 0'
        }}>
          <div style={{
            position: 'absolute', top: 0, right: 0,
            width: 80, height: 80,
            background: 'linear-gradient(135deg, transparent 50%, rgba(6,182,212,0.15) 50%)'
          }}></div>
        </div>

        <div className="auth-logo">FlowBoard</div>
        <p className="auth-tagline">Create your team workspace</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              className="form-input"
              type="text"
              placeholder="Alex Johnson"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="alex@company.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
            <div style={{ height: 4, background: 'var(--bg3)', borderRadius: 999, marginTop: 8, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 999,
                background: form.password.length >= 10 ? 'var(--green)' : form.password.length >= 6 ? 'var(--yellow)' : 'var(--red)',
                width: `${Math.min((form.password.length / 12) * 100, 100)}%`,
                transition: 'all 0.3s'
              }}></div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading}
            style={{ justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 8 }}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16 }}></span> Creating...</> : 'Create Account →'}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
