import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { analyticsService } from '../services/analyticsService';

const TransparencyDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const d = await analyticsService.getTransparencyData();
        setData(d);
      } catch (e) {
        toast.error('Failed to load transparency data');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="px-4 py-6 sm:px-0">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Transparency Dashboard</h1>
      <p className="text-sm text-gray-600 mb-6">Public stats on complaint handling</p>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm text-gray-500">Total</div>
          <div className="text-2xl font-bold">{data.overview.totalComplaints}</div>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm text-gray-500">Resolved</div>
          <div className="text-2xl font-bold">{data.overview.resolvedComplaints}</div>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm text-gray-500">Resolution Rate</div>
          <div className="text-2xl font-bold">{data.overview.resolutionRate}%</div>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm text-gray-500">Avg Time</div>
          <div className="text-2xl font-bold">{data.overview.avgResolutionTime} days</div>
        </div>
      </div>
    </div>
  );
};

export default TransparencyDashboard;



