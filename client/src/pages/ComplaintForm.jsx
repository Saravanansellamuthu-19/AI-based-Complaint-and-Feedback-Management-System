import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { complaintService } from '../services/complaintService';

const ComplaintForm = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    severity: 'medium',
    isAnonymous: false,
    isVerified: false,
  });

  // Load saved draft from localStorage on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem('complaintDraft');
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setFormData(draft);
        toast.success('Draft restored');
      } catch (err) {
        console.error('Error loading draft:', err);
      }
    }
  }, []);

  // Save draft to localStorage whenever form data changes
  useEffect(() => {
    if (formData.title || formData.description || formData.category) {
      localStorage.setItem('complaintDraft', JSON.stringify(formData));
    }
  }, [formData]);

  const validateForm = () => {
    const newErrors = {};
    
    if (formData.title.trim().length < 5) {
      newErrors.title = 'Title must be at least 5 characters';
    } else if (formData.title.trim().length > 200) {
      newErrors.title = 'Title cannot exceed 200 characters';
    }
    
    if (formData.description.trim().length < 20) {
      newErrors.description = 'Description must be at least 20 characters';
    } else if (formData.description.trim().length > 2000) {
      newErrors.description = 'Description cannot exceed 2000 characters';
    }
    
    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
    // Clear error for this field when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the validation errors');
      return;
    }
    
    try {
      setLoading(true);
      await complaintService.createComplaint(formData);
      toast.success('Complaint submitted successfully');
      // Clear the draft from localStorage after successful submission
      localStorage.removeItem('complaintDraft');
      navigate('/dashboard');
    } catch (err) {
      console.error('Submission error:', err);
      const errorMsg = err.response?.data?.message || err.message || 'Failed to submit complaint';
      
      // Show validation errors if available
      if (err.response?.data?.errors) {
        const backendErrors = {};
        err.response.data.errors.forEach((error) => {
          backendErrors[error.path || error.param] = error.msg;
        });
        setErrors(backendErrors);
      }
      
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const clearDraft = () => {
    if (window.confirm('Are you sure you want to clear the form?')) {
      setFormData({
        title: '',
        description: '',
        category: '',
        severity: 'medium',
        isAnonymous: false,
        isVerified: false,
      });
      setErrors({});
      localStorage.removeItem('complaintDraft');
      toast.success('Form cleared');
    }
  };

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Submit a Complaint</h1>
        <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Title <span className="text-red-500">*</span>
            </label>
            <input 
              className={`mt-1 w-full border rounded-md px-3 py-2 ${
                errors.title ? 'border-red-500' : 'border-gray-300'
              }`}
              name="title" 
              required 
              value={formData.title} 
              onChange={handleChange}
              placeholder="Enter complaint title (min 5 characters)"
            />
            <div className="flex justify-between mt-1">
              {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
              <p className={`text-sm ml-auto ${
                formData.title.length < 5 ? 'text-red-500' : 'text-gray-500'
              }`}>
                {formData.title.length}/200
              </p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea 
              className={`mt-1 w-full border rounded-md px-3 py-2 ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              name="description" 
              rows={6} 
              required 
              value={formData.description} 
              onChange={handleChange}
              placeholder="Provide detailed description (min 20 characters)"
            />
            <div className="flex justify-between mt-1">
              {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
              <p className={`text-sm ml-auto ${
                formData.description.length < 20 ? 'text-red-500' : 'text-gray-500'
              }`}>
                {formData.description.length}/2000
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Category <span className="text-red-500">*</span>
              </label>
              <select 
                className={`mt-1 w-full border rounded-md px-3 py-2 ${
                  errors.category ? 'border-red-500' : 'border-gray-300'
                }`}
                name="category" 
                required 
                value={formData.category} 
                onChange={handleChange}
              >
                <option value="">Select category</option>
                <option value="infrastructure">Infrastructure</option>
                <option value="academic">Academic</option>
                <option value="hostel">Hostel</option>
                <option value="canteen">Canteen</option>
                <option value="safety">Safety</option>
                <option value="administration">Administration</option>
                <option value="faculty">Faculty</option>
                <option value="transport">Transport</option>
                <option value="other">Other</option>
              </select>
              {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Severity</label>
              <select className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2" name="severity" value={formData.severity} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" name="isAnonymous" checked={formData.isAnonymous} onChange={handleChange} />
              Submit anonymously
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" name="isVerified" checked={formData.isVerified} onChange={handleChange} />
              Verified complaint (higher priority)
            </label>
          </div>

          <div className="flex justify-between items-center gap-3">
            <button 
              type="button" 
              onClick={clearDraft} 
              className="px-4 py-2 text-red-600 hover:text-red-700 text-sm"
            >
              Clear Draft
            </button>
            <div className="flex gap-3">
              <button 
                type="button" 
                onClick={() => navigate('/dashboard')} 
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                type="submit"
                disabled={loading} 
                className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ComplaintForm;

