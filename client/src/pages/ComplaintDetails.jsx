import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { complaintService } from '../services/complaintService';
import { useAuth } from '../context/AuthContext';

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState(false);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const load = async () => {
    try {
      setLoading(true);
      const data = await complaintService.getComplaint(id);
      setComplaint(data);
    } catch (e) {
      toast.error('Failed to load complaint');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const setInProgress = async () => {
    try {
      setActioning(true);
      await complaintService.setStatus(id, 'in_review', 'Marked as in progress');
      toast.success('Marked as In Progress');
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || 'Failed to update');
    } finally {
      setActioning(false);
    }
  };

  const setResolved = async () => {
    try {
      setActioning(true);
      await complaintService.setStatus(id, 'closed', 'Marked as resolved');
      toast.success('Marked as Resolved');
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || 'Failed to update');
    } finally {
      setActioning(false);
    }
  };

  const setFake = async () => {
    try {
      setActioning(true);
      await complaintService.markAsFalse(id);
      toast.success('Marked as Fake (-5 trust score)');
      await load();
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || 'Failed to update');
    } finally {
      setActioning(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!complaint) return null;

  return (
    <div className="px-4 py-6 sm:px-0 max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="mb-4 text-primary-600 hover:underline text-sm">
        ← Back
      </button>
      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{complaint.title}</h1>
          {isAdmin && (
            <span className="text-xs px-2 py-1 rounded bg-purple-100 text-purple-700">Admin View</span>
          )}
        </div>
        <div className="text-sm text-gray-600 capitalize">
          {complaint.category} • {complaint.priority} • {complaint.status.replace('_', ' ')}
        </div>
        <p className="text-gray-800 whitespace-pre-wrap">{complaint.description}</p>

        {isAdmin && (
          <div className="pt-4 border-t border-gray-200 flex flex-wrap gap-2">
            <button
              onClick={setResolved}
              disabled={actioning}
              className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-md disabled:opacity-50"
            >
              Resolved
            </button>
            <button
              onClick={setInProgress}
              disabled={actioning}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-md disabled:opacity-50"
            >
              In Progress
            </button>
            <button
              onClick={setFake}
              disabled={actioning}
              className="bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-medium px-4 py-2 rounded-md disabled:opacity-50"
            >
              Fake (-5 trust)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComplaintDetails;


