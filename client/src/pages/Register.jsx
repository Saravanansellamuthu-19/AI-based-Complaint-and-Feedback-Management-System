import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', studentId: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      await register({ name: formData.name, email: formData.email, studentId: formData.studentId, password: formData.password });
      toast.success('Registration successful');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 p-4">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-lg">
        <h2 className="text-3xl font-extrabold text-gray-900 text-center">Create account</h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Or{' '}
          <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
            sign in
          </Link>
        </p>
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <input className="w-full border border-gray-300 rounded-md px-3 py-2" placeholder="Full name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          <input className="w-full border border-gray-300 rounded-md px-3 py-2" placeholder="Email" type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          <input className="w-full border border-gray-300 rounded-md px-3 py-2" placeholder="Student ID" required value={formData.studentId} onChange={(e) => setFormData({ ...formData, studentId: e.target.value })} />
          <input className="w-full border border-gray-300 rounded-md px-3 py-2" placeholder="Password" type="password" required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
          <input className="w-full border border-gray-300 rounded-md px-3 py-2" placeholder="Confirm password" type="password" required value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} />
          <button type="submit" disabled={loading} className="w-full bg-primary-600 hover:bg-primary-700 text-white rounded-md py-2 font-medium disabled:opacity-50">
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;



