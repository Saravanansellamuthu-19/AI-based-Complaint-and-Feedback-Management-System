import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { complaintService } from '../services/complaintService';
import { analyticsService } from '../services/analyticsService';
import { formatDate } from '../utils/formatDate';

const Dashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setLoading(true);
      const [complaintsData, statsData] = await Promise.all([complaintService.getComplaints(), analyticsService.getUserStats()]);
      setComplaints(complaintsData.complaints);
      setStats(statsData);
    } catch (e) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-cyan-600 bg-clip-text text-transparent">Student Dashboard</h1>
        <p className="mt-2 text-base text-secondary-600">Welcome back, <span className="font-semibold text-primary-700">{user?.name}</span>!</p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-gradient-to-br from-cyan-500 via-primary-500 to-teal-600 shadow-xl rounded-2xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium opacity-90 uppercase tracking-wide">Trust Score</div>
                <div className="text-3xl font-bold mt-2">{stats.trustScore}/50</div>
              </div>
              <div className="bg-white/20 p-3 rounded-xl">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 shadow-xl rounded-2xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium opacity-90 uppercase tracking-wide">Total Complaints</div>
                <div className="text-3xl font-bold mt-2">{stats.totalComplaints}</div>
              </div>
              <div className="bg-white/20 p-3 rounded-xl">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-emerald-500 to-green-600 shadow-xl rounded-2xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium opacity-90 uppercase tracking-wide">Resolved</div>
                <div className="text-3xl font-bold mt-2">{stats.resolvedComplaints}</div>
              </div>
              <div className="bg-white/20 p-3 rounded-xl">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 shadow-xl rounded-2xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium opacity-90 uppercase tracking-wide">Pending</div>
                <div className="text-3xl font-bold mt-2">{stats.pendingComplaints}</div>
              </div>
              <div className="bg-white/20 p-3 rounded-xl">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white shadow-2xl rounded-2xl border border-secondary-200 overflow-hidden">
        <div className="px-6 py-5 bg-gradient-to-r from-primary-600 via-cyan-600 to-teal-600 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-white">My Complaints</h3>
            <p className="text-sm text-primary-50 mt-1">Track your submitted complaints</p>
          </div>
          <div className="flex gap-3">
            <Link to="/feedback" className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg transform hover:scale-105 transition-all duration-200">
              Send Feedback
            </Link>
            <Link to="/complaint/new" className="bg-white text-primary-700 hover:bg-primary-50 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg transform hover:scale-105 transition-all duration-200">
              + New Complaint
            </Link>
          </div>
        </div>
        <ul className="divide-y divide-secondary-100">
          {complaints.length === 0 ? (
            <li className="px-6 py-12 text-center">
              <svg className="mx-auto h-12 w-12 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="mt-2 text-secondary-500 font-medium">No complaints found</p>
            </li>
          ) : (
            complaints.map((c) => (
              <li key={c._id} className="px-6 py-4 hover:bg-gradient-to-r hover:from-primary-50 hover:to-cyan-50 transition-all duration-200">
                <div className="flex items-center justify-between gap-3">
                  <Link to={`/complaint/${c._id}`} className="text-sm font-semibold text-secondary-900 hover:text-primary-700 hover:underline transition-colors">
                    {c.title}
                  </Link>
                  <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
                    c.status === 'closed' 
                      ? 'border-green-200 bg-green-50 text-green-700' 
                      : c.status === 'in_review' 
                      ? 'border-blue-200 bg-blue-50 text-blue-700' 
                      : c.status === 'rejected' 
                      ? 'border-red-200 bg-red-50 text-red-700' 
                      : 'border-amber-200 bg-amber-50 text-amber-700'
                  }`}>
                    {c.status === 'closed' ? 'Resolved' : c.status === 'in_review' ? 'In Progress' : c.status === 'rejected' ? 'Fake' : 'Submitted'}
                  </span>
                </div>
                <div className="text-xs text-secondary-600 mt-2 flex items-center gap-2">
                  <span className="capitalize font-medium text-primary-700">{c.category}</span>
                  <span className="text-secondary-400">•</span>
                  <span>{formatDate(c.createdAt)}</span>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
