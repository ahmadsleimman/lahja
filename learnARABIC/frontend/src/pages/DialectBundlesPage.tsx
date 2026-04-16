import { ArrowLeftIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

interface BundleType {
  id: number;
  bundle?: {
    id: number;
    name: string;
    session_count: number;
    is_free_trial?: boolean;
  };
  remaining_sessions: number;
  status: string;
  expiry_date: string;
  purchase_date: string;
}

interface DialectInfo {
  id: number;
  name: string;
}

export const DialectBundlesPage: React.FC = () => {
  const navigate = useNavigate();
  const { dialectId } = useParams<{ dialectId: string }>();
  const [bundles, setBundles] = useState<BundleType[]>([]);
  const [dialect, setDialect] = useState<DialectInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDialectBundles();
  }, [dialectId]);

  const fetchDialectBundles = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/subscriptions/my-bundles/by-dialect/${dialectId}/`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDialect(data.dialect);
        setBundles(data.bundles || []);
      }
    } catch (error) {
      console.error('Error fetching dialect bundles:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F8F5F0' }}>
      {/* Header */}
      <div className="bg-white shadow-sm border-b" style={{ borderColor: '#E5E0D8' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/session-credits')}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ArrowLeftIcon className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-lg" style={{ backgroundColor: '#e6f4f5' }}>
                <BookOpenIcon className="w-6 h-6" style={{ color: '#006D77' }} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{dialect?.name || 'Dialect'} Bundles</h1>
                <p className="text-gray-600">Your session bundles for this dialect</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: '#006D77' }}></div>
          </div>
        ) : bundles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No bundles found for this dialect</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bundles.map((bundle) => (
              <div
                key={bundle.id}
                className="bg-white border rounded-xl p-6 hover:shadow-md transition-shadow" style={{ borderColor: '#E5E0D8' }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                      {bundle.bundle?.name || 'Session Bundle'}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${bundle.status === 'active' ? 'bg-success-50 text-success-400' :
                        bundle.status === 'expired' ? 'bg-error-50 text-error-400' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                        {bundle.status}
                      </span>
                      {bundle.bundle?.is_free_trial && (
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                          Free Trial
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="bg-primary-50 p-3 rounded-lg">
                    <p className="text-gray-600 text-sm mb-1">Remaining</p>
                    <p className="text-2xl font-bold" style={{ color: '#006D77' }}>
                      {bundle.remaining_sessions}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-600 text-sm mb-1">Total Sessions</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {bundle.bundle?.session_count || 0}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-600 text-sm mb-1">Expires</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {new Date(bundle.expiry_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {bundle.status === 'active' && bundle.remaining_sessions > 0 && (
                  <button
                    onClick={() => navigate(`/book-session?bundle_id=${bundle.id}&dialect_id=${dialectId}`)}
                    className="w-full text-white py-3 rounded-lg font-medium transition-colors" style={{ backgroundColor: '#006D77' }}
                  >
                    Book a Session
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
