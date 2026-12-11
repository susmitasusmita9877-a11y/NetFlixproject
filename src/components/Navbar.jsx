import { useNavigate } from 'react-router-dom';
import { clearStoredUser } from '../utils/auth';

export default function Navbar({ onSearch, showSearch = true }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearStoredUser();
    navigate('/login');
  };

  return (
    <nav className="cinema-navbar fixed top-0 left-0 right-0 z-50 bg-netflix-black/95 backdrop-blur-sm px-6 py-4 flex items-center justify-between">
      <span
        onClick={() => navigate('/dashboard')}
        className="cinema-brand text-netflix-red font-bold text-2xl cursor-pointer"
      >
        NETFLIX
      </span>
      {showSearch && onSearch && (
        <input
          type="text"
          placeholder="Search movies..."
          className="cinema-search bg-netflix-dark border border-gray-600 rounded px-4 py-2 w-64 focus:outline-none focus:border-netflix-red"
          onChange={(e) => onSearch(e.target.value)}
        />
      )}
      <button
        onClick={handleLogout}
        className="cinema-logout bg-netflix-red hover:bg-red-600 px-4 py-2 rounded font-medium transition"
      >
        Logout
      </button>
    </nav>
  );
}
