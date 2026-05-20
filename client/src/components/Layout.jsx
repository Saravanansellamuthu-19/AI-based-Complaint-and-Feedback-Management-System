import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={`min-h-screen ${isAdmin ? 'bg-gradient-to-br from-purple-50 to-indigo-50' : 'bg-gray-50'}`}>
      <nav className={`${isAdmin ? 'bg-gradient-to-r from-purple-600 to-indigo-600 shadow-lg' : 'bg-white shadow-md'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <Link to={isAdmin ? '/admin/dashboard' : '/dashboard'} className={`text-2xl font-bold ${isAdmin ? 'text-white' : 'text-primary-600'}`}>
                  Complaint & Feedback System
                </Link>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                {isAdmin ? (
                  <>
                    <Link
                      to="/admin/dashboard"
                      className="border-transparent text-white hover:text-purple-200 inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-white text-sm font-medium"
                    >
                      Admin Dashboard
                    </Link>
                    <Link
                      to="/transparency"
                      className="border-transparent text-white hover:text-purple-200 inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-white text-sm font-medium"
                    >
                      Transparency
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/dashboard"
                      className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/complaint/new"
                      className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                    >
                      New Complaint
                    </Link>
                    <Link
                      to="/feedback"
                      className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                    >
                      Feedback
                    </Link>
                    <Link
                      to="/transparency"
                      className="border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium"
                    >
                      Transparency
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className={`text-sm ${isAdmin ? 'text-white' : 'text-gray-700'}`}>
                <span className="font-medium">{user?.name}</span>
                {user?.role === 'admin' && (
                  <span className={`ml-2 px-2 py-1 text-xs ${isAdmin ? 'bg-white bg-opacity-20 text-white' : 'bg-purple-100 text-purple-800'} rounded`}>
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                className={`${isAdmin ? 'bg-white text-purple-600 hover:bg-purple-50' : 'bg-red-500 hover:bg-red-600 text-white'} px-4 py-2 rounded-md text-sm font-medium`}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;



