import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { setStoredUser, getStoredUser } from '../utils/auth';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const err = {};
    if (!form.fullName.trim()) err.fullName = 'Full name is required';
    if (!form.email.trim()) err.email = 'Email is required';
    else if (!emailRegex.test(form.email)) err.email = 'Invalid email format';
    if (form.password.length < 6) err.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) err.confirmPassword = 'Passwords do not match';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const existing = getStoredUser();
    if (existing && existing.email === form.email) {
      setErrors({ email: 'Email already registered' });
      return;
    }
    setStoredUser({ fullName: form.fullName, email: form.email });
    navigate('/dashboard');
  };

  return (
    <div className="auth-page min-h-screen flex items-center justify-center bg-netflix-black px-4">
      <div className="auth-panel w-full max-w-md bg-netflix-dark/90 rounded-lg p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-center mb-6">Sign Up</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Full Name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="auth-input w-full rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-netflix-red"
            />
            {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>}
          </div>
          <div>
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="auth-input w-full rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-netflix-red"
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>
          <div>
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="auth-input w-full rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-netflix-red"
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
          </div>
          <div>
            <input
              type="password"
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="auth-input w-full rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-netflix-red"
            />
            {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
          </div>
          <button type="submit" className="auth-submit w-full py-3 rounded font-semibold transition">
            Sign Up
          </button>
        </form>
        <p className="text-center mt-4 text-gray-400">
          Already have an account? <Link to="/login" className="auth-link hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}
