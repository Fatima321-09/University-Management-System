import { useState } from 'react';
import DashboardIcon from '../DashboardIcon';
import { useFeedback } from '../Feedback';
import { login, setToken } from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const { showToast } = useFeedback();

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    try {
      const { data } = await login({ email, password });
      setToken(data.token);
    } catch (error) {
      showToast(error.response?.data?.message || 'Unable to sign in. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="login-page">
      <section className="card login-card" aria-labelledby="login-heading">
        <div className="nav-brand">
          <span className="brand-icon"><DashboardIcon name="brand" /></span>
          UniManager
        </div>
        <h1 id="login-heading">Admin sign in</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <input id="login-email" type="email" autoComplete="username" required
              value={email} onChange={event => setEmail(event.target.value)} />
          </div>
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="password-field">
              <input id="login-password" type={passwordVisible ? 'text' : 'password'}
                autoComplete="current-password" required value={password}
                onChange={event => setPassword(event.target.value)} />
              <button type="button" className="password-toggle"
                aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                aria-controls="login-password"
                onClick={() => setPasswordVisible(visible => !visible)}>
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
                  <circle cx="12" cy="12" r="2.5" />
                  {passwordVisible && <path d="m3 3 18 18" />}
                </svg>
              </button>
            </div>
          </div>
          <button className="btn-primary" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="demo-login">Demo login: admin@unimanager.pk / admin123</p>
      </section>
    </main>
  );
}
