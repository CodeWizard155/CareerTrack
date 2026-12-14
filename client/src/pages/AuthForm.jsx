import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../api/client.js';
import { Alert, Field } from '../components/ui.jsx';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (isRegister && !values.name.trim()) e.name = 'Name is required';
    if (!EMAIL_RE.test(values.email.trim())) e.email = 'Enter a valid email';
    if (isRegister ? values.password.length < 6 : !values.password) {
      e.password = isRegister ? 'At least 6 characters' : 'Password is required';
    }
    if (isRegister && values.confirm !== values.password) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (isRegister) await register(values.name.trim(), values.email.trim(), values.password);
      else await login(values.email.trim(), values.password);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, isRegister ? 'Registration failed' : 'Login failed'));
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={onSubmit} noValidate>
        <h1 className="brand">CareerTrack</h1>
        <p className="muted">{isRegister ? 'Create your account' : 'Sign in to track your job search'}</p>
        <Alert>{serverError}</Alert>
        {isRegister && (
          <Field label="Name" error={errors.name}>
            <input value={values.name} onChange={set('name')} autoComplete="name" />
          </Field>
        )}
        <Field label="Email" error={errors.email}>
          <input type="email" value={values.email} onChange={set('email')} autoComplete="email" />
        </Field>
        <Field label="Password" error={errors.password}>
          <input type="password" value={values.password} onChange={set('password')}
            autoComplete={isRegister ? 'new-password' : 'current-password'} />
        </Field>
        {isRegister && (
          <Field label="Confirm password" error={errors.confirm}>
            <input type="password" value={values.confirm} onChange={set('confirm')} autoComplete="new-password" />
          </Field>
        )}
        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
        </button>
        <p className="muted center">
          {isRegister
            ? <>Already have an account? <Link to="/login">Sign in</Link></>
            : <>New here? <Link to="/register">Create an account</Link></>}
        </p>
      </form>
    </div>
  );
}
