import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { adminService } from '../services/adminService';
import { complaintService } from '../services/complaintService';
import { feedbackService } from '../services/feedbackService';

// Admin dashboard: list all complaints and allow delete (requested)
const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [actioningId, setActioningId] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: 'high', page: 1 });
  const [activeTab, setActiveTab] = useState('complaints');

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'complaints') {
        const [dashboard, complaintsData] = await Promise.all([
          adminService.getDashboard(),
          complaintService.getComplaints(filters),
        ]);
        setDashboardData(dashboard);
        setComplaints(complaintsData.complaints);
      } else if (activeTab === 'feedback') {
        const [dashboard, feedbackData] = await Promise.all([
          adminService.getDashboard(),
          feedbackService.getFeedback(),
        ]);
        setDashboardData(dashboard);
        setFeedback(feedbackData.feedback);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to load dashboard data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (complaintId) => {
    const ok = window.confirm('Delete this complaint from admin view? This will hide it but preserve statistics.');
    if (!ok) return;

    try {
      setDeletingId(complaintId);
      await complaintService.deleteComplaint(complaintId);
      toast.success('Complaint removed from admin panel');
      // ✅ Soft delete: Remove from visible list only, stats/counts remain unchanged
      setComplaints((prev) => prev.filter((c) => c._id !== complaintId));
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to delete complaint');
    } finally {
      setDeletingId(null);
    }
  };

  const refreshCountsOnly = async () => {
    try {
      const dashboard = await adminService.getDashboard();
      setDashboardData(dashboard);
    } catch (e) {
      // Don't block UI if counts refresh fails
    }
  };

  const handleSetInProgress = async (complaintId) => {
    try {
      setActioningId(complaintId);
      await complaintService.setStatus(complaintId, 'in_review', 'Marked as in progress');
      toast.success('Marked as In Progress');
      setComplaints((prev) => prev.map((c) => (c._id === complaintId ? { ...c, status: 'in_review' } : c)));
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to update status');
    } finally {
      setActioningId(null);
    }
  };

  const handleSetResolved = async (complaintId) => {
    try {
      setActioningId(complaintId);
      await complaintService.setStatus(complaintId, 'closed', 'Marked as resolved');
      toast.success('Marked as Resolved');
      setComplaints((prev) => prev.map((c) => (c._id === complaintId ? { ...c, status: 'closed' } : c)));
      // ✅ Requirement: resolved count should increase after admin resolves
      await refreshCountsOnly();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to mark resolved');
    } finally {
      setActioningId(null);
    }
  };

  const handleSetFake = async (complaintId) => {
    try {
      setActioningId(complaintId);
      await complaintService.markAsFalse(complaintId);
      toast.success('Marked as Fake (-5 trust score)');
      setComplaints((prev) => prev.map((c) => (c._id === complaintId ? { ...c, status: 'rejected', isFalseComplaint: true } : c)));
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Failed to mark fake');
    } finally {
      setActioningId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Admin Dashboard</h1>
        <p className="mt-2 text-base text-secondary-600">Manage all student complaints and feedback</p>
      </div>

      {dashboardData && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600 shadow-xl rounded-2xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium opacity-90 uppercase tracking-wide">Total Complaints</div>
                <div className="text-3xl font-bold mt-2">{dashboardData.stats.total}</div>
              </div>
              <div className="bg-white/20 p-3 rounded-xl">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9 4a1 1 0 10-2 0v5a1 1 0 102 0V9zm-3 2a1 1 0 10-2 0v3a1 1 0 102 0v-3zm-3 3a1 1 0 10-2 0v1a1 1 0 102 0v-1z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-amber-500 to-orange-600 shadow-xl rounded-2xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium opacity-90 uppercase tracking-wide">Pending</div>
                <div className="text-3xl font-bold mt-2">{dashboardData.stats.pending}</div>
              </div>
              <div className="bg-white/20 p-3 rounded-xl">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-xl rounded-2xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium opacity-90 uppercase tracking-wide">Resolved</div>
                <div className="text-3xl font-bold mt-2">{dashboardData.stats.resolved}</div>
              </div>
              <div className="bg-white/20 p-3 rounded-xl">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-rose-500 to-pink-600 shadow-xl rounded-2xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium opacity-90 uppercase tracking-wide">High Priority</div>
                <div className="text-3xl font-bold mt-2">{dashboardData.stats.highPriority}</div>
              </div>
              <div className="bg-white/20 p-3 rounded-xl">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="mb-6 border-b border-secondary-200 bg-white rounded-t-2xl shadow-lg">
        <nav className="flex space-x-8 px-6">
          <button
            onClick={() => setActiveTab('complaints')}
            className={`py-4 px-1 border-b-2 font-semibold text-sm transition-all duration-200 ${
              activeTab === 'complaints'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
            }`}
          >
            📋 Complaints
          </button>
          <button
            onClick={() => setActiveTab('feedback')}
            className={`py-4 px-1 border-b-2 font-semibold text-sm transition-all duration-200 ${
              activeTab === 'feedback'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-secondary-500 hover:text-secondary-700 hover:border-secondary-300'
            }`}
          >
            💬 Student Feedback
          </button>
        </nav>
      </div>

      {activeTab === 'complaints' && (
        <>
          <div className="bg-white shadow-lg rounded-2xl border border-secondary-200 p-5 mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-secondary-700 mb-2">Status Filter</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
                  className="w-full border border-secondary-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                >
                  <option value="">All Status</option>
                  <option value="submitted">Submitted</option>
                  <option value="in_review">In Review</option>
                  <option value="action_taken">Action Taken</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-secondary-700 mb-2">Priority Filter</label>
                <select
                  value={filters.priority}
                  onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}
                  className="w-full border border-secondary-300 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                >
                  <option value="">All Priority</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white shadow-2xl rounded-2xl border border-secondary-200 overflow-hidden">
            <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
              <h3 className="text-xl font-bold text-white">All Students&apos; Complaints</h3>
              <p className="text-sm text-indigo-100 mt-1">Review and manage submitted complaints</p>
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
                complaints.map((complaint) => (
                  <li key={complaint._id} className="px-6 py-5 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all duration-200">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <Link to={`/complaint/${complaint._id}`} className="text-base font-bold text-secondary-900 hover:text-indigo-600 hover:underline transition-colors">
                          {complaint.title}
                        </Link>
                        <div className="text-xs text-secondary-600 mt-2 flex flex-wrap items-center gap-2">
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-lg font-semibold capitalize">{complaint.category}</span>
                          {complaint.userId?.name ? (
                            <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-lg font-semibold">
                              {complaint.userId.name}
                              {complaint.userId.studentId ? ` (${complaint.userId.studentId})` : ''}
                            </span>
                          ) : null}
                          <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg font-semibold uppercase">{complaint.priority}</span>
                          <span className="px-2 py-1 bg-secondary-100 text-secondary-700 rounded-lg font-semibold">
                            {complaint.status === 'in_review'
                              ? 'In Progress'
                              : complaint.status === 'closed'
                                ? 'Resolved'
                                : complaint.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="shrink-0 flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => handleSetResolved(complaint._id)}
                          disabled={actioningId === complaint._id}
                          className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white text-xs font-semibold px-3 py-2 rounded-lg disabled:opacity-50 shadow-md transform hover:scale-105 transition-all duration-200"
                        >
                          ✓ Resolved
                        </button>
                        <button
                          onClick={() => handleSetInProgress(complaint._id)}
                          disabled={actioningId === complaint._id}
                          className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white text-xs font-semibold px-3 py-2 rounded-lg disabled:opacity-50 shadow-md transform hover:scale-105 transition-all duration-200"
                        >
                          ⏳ In Progress
                        </button>
                        <button
                          onClick={() => handleSetFake(complaint._id)}
                          disabled={actioningId === complaint._id}
                          className="bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white text-xs font-semibold px-3 py-2 rounded-lg disabled:opacity-50 shadow-md transform hover:scale-105 transition-all duration-200"
                        >
                          ⚠ Fake
                        </button>
                        <button
                          onClick={() => handleDelete(complaint._id)}
                          disabled={deletingId === complaint._id}
                          className="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white text-xs font-semibold px-3 py-2 rounded-lg disabled:opacity-50 shadow-md transform hover:scale-105 transition-all duration-200"
                          title="Delete complaint"
                        >
                          {deletingId === complaint._id ? '⌛ Deleting...' : '🗑 Delete'}
                        </button>
                      </div>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </>
      )}

      {activeTab === 'feedback' && (
        <div className="bg-white shadow-2xl rounded-2xl border border-secondary-200 overflow-hidden">
          <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
            <h3 className="text-xl font-bold text-white">Student Feedback</h3>
            <p className="text-sm text-indigo-100 mt-1">Review feedback from students</p>
          </div>

          <ul className="divide-y divide-secondary-100">
            {feedback.length === 0 ? (
              <li className="px-6 py-12 text-center">
                <svg className="mx-auto h-12 w-12 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
                <p className="mt-2 text-secondary-500 font-medium">No feedback received yet</p>
              </li>
            ) : (
              feedback.map((item) => (
                <li key={item._id} className="px-6 py-5 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all duration-200">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h4 className="text-base font-bold text-secondary-900">{item.title}</h4>
                      <p className="text-sm text-secondary-700 mt-2 leading-relaxed">{item.content}</p>
                      <div className="text-xs text-secondary-600 mt-3 flex flex-wrap gap-2">
                        <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-lg font-semibold capitalize">
                          {item.type.replace('_', ' ')}
                        </span>
                        {item.userId?.name && !item.isAnonymous && (
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-lg font-semibold">
                            {item.userId.name}
                          </span>
                        )}
                        {item.isAnonymous && (
                          <span className="px-2 py-1 bg-secondary-100 text-secondary-600 rounded-lg font-medium italic">
                            Anonymous
                          </span>
                        )}
                        <span className="px-2 py-1 bg-secondary-100 text-secondary-700 rounded-lg font-medium">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                        {item.rating && (
                          <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg font-semibold">
                            ⭐ {item.rating}/5
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
