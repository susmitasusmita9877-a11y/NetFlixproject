import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getStoredUser, setStoredUser } from '../utils/auth';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const user = getStoredUser();
    if (!user || user.email !== email) {
      setError('No account found with this email. Please sign up.');
      return;
    }
    setStoredUser(user);
    navigate('/dashboard');
  };

  return (
    <div className="auth-page min-h-screen flex items-center justify-center bg-netflix-black px-4">
      <div className="auth-panel w-full max-w-md bg-netflix-dark/90 rounded-lg p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-center mb-6">Sign In</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="auth-input w-full rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-netflix-red"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="auth-input w-full rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-netflix-red"
            required
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button type="submit" className="auth-submit w-full py-3 rounded font-semibold transition">
            Sign In
          </button>
        </form>
        <p className="text-center mt-4 text-gray-400">
          New to Netflix? <Link to="/signup" className="auth-link hover:underline">Sign up now</Link>
        </p>
      </div>
    </div>
  );
}
