import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { feedbackService } from '../services/feedbackService';

const FeedbackForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', type: 'general', rating: 5, isAnonymous: false });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await feedbackService.createFeedback(formData);
      toast.success('Feedback submitted');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 py-6 sm:px-0 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Submit Feedback</h1>
      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Type</label>
          <select className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2" name="type" value={formData.type} onChange={handleChange}>
            <option value="general">General</option>
            <option value="suggestion">Suggestion</option>
            <option value="complaint_followup">Complaint Follow-up</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Title</label>
          <input className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2" name="title" required value={formData.title} onChange={handleChange} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Content</label>
          <textarea className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2" name="content" rows={6} required value={formData.content} onChange={handleChange} />
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" name="isAnonymous" checked={formData.isAnonymous} onChange={handleChange} />
          Submit anonymously
        </label>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/dashboard')} className="px-4 py-2 border border-gray-300 rounded-md">
            Cancel
          </button>
          <button disabled={loading} className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md disabled:opacity-50">
            {loading ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FeedbackForm;



