import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Decorative corner */}
        <div style={{
          position: 'absolute', top: -1, right: -1,
          width: 80, height: 80, overflow: 'hidden', borderRadius: '0 20px 0 0'
        }}>
          <div style={{
            position: 'absolute', top: 0, right: 0,
            width: 80, height: 80,
            background: 'linear-gradient(135deg, transparent 50%, rgba(99,102,241,0.15) 50%)'
          }}></div>
        </div>

        <div className="auth-logo">FlowBoard</div>
        <p className="auth-tagline">Sign in to your workspace</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@company.com"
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
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading}
            style={{ justifyContent: 'center', padding: '13px', fontSize: 15, marginTop: 8 }}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16 }}></span> Signing in...</> : 'Sign In →'}
          </button>
        </form>

        <div className="auth-switch">
          Don't have an account? <Link to="/register">Create one</Link>
        </div>

        <div style={{ marginTop: 32, padding: '16px', background: 'rgba(99,102,241,0.06)', borderRadius: 12, border: '1px solid rgba(99,102,241,0.1)' }}>
          <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, fontFamily: "'Space Mono', monospace", letterSpacing: '1px' }}>DEMO CREDENTIALS</p>
          <p style={{ fontSize: 12, color: 'var(--text2)' }}>Register a new account to get started instantly.</p>
        </div>
      </div>
    </div>
  );
}
