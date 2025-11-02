import React, { useState } from 'react';
import { 
  useGetCoursesQuery, 
  useGetSessionsQuery, 
  useGetBookingsQuery,
  useGetBundlesQuery,
  useGetPurchasedBundlesQuery,
  useGetPlacementTestsQuery,
  useGetAvailabilityQuery,
  useGetBookingRequestsQuery,
  useGetDirectSessionsQuery
} from '../services/api';
import { API_ENDPOINTS } from '../config/apiEndpoints';

const APITestPage: React.FC = () => {
  const [activeEndpoint, setActiveEndpoint] = useState<string>('courses');

  // RTK Query hooks
  const coursesQuery = useGetCoursesQuery({});
  const sessionsQuery = useGetSessionsQuery();
  const bookingsQuery = useGetBookingsQuery();
  const bundlesQuery = useGetBundlesQuery();
  const purchasedBundlesQuery = useGetPurchasedBundlesQuery();
  const placementTestsQuery = useGetPlacementTestsQuery();
  const availabilityQuery = useGetAvailabilityQuery({});
  const bookingRequestsQuery = useGetBookingRequestsQuery();
  const directSessionsQuery = useGetDirectSessionsQuery();

  const endpoints = [
    { key: 'courses', label: 'Courses', query: coursesQuery, url: API_ENDPOINTS.courses },
    { key: 'sessions', label: 'Sessions', query: sessionsQuery, url: API_ENDPOINTS.sessions },
    { key: 'bookings', label: 'Bookings', query: bookingsQuery, url: API_ENDPOINTS.bookings },
    { key: 'bundles', label: 'Bundles', query: bundlesQuery, url: API_ENDPOINTS.bundles },
    { key: 'purchased-bundles', label: 'Purchased Bundles', query: purchasedBundlesQuery, url: API_ENDPOINTS.purchasedBundles },
    { key: 'placement-tests', label: 'Placement Tests', query: placementTestsQuery, url: API_ENDPOINTS.placementTests },
    { key: 'availability', label: 'Availability', query: availabilityQuery, url: API_ENDPOINTS.availability },
    { key: 'booking-requests', label: 'Booking Requests', query: bookingRequestsQuery, url: API_ENDPOINTS.bookingRequests },
    { key: 'direct-sessions', label: 'Direct Sessions', query: directSessionsQuery, url: API_ENDPOINTS.directSessions },
  ];

  const activeQuery = endpoints.find(e => e.key === activeEndpoint)?.query;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">API Endpoints Test Page</h1>
        
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Available Endpoints</h2>
          <div className="grid grid-cols-3 gap-4">
            {endpoints.map((endpoint) => (
              <button
                key={endpoint.key}
                onClick={() => setActiveEndpoint(endpoint.key)}
                className={`p-4 rounded-lg text-left border-2 transition-colors ${
                  activeEndpoint === endpoint.key
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-gray-200 hover:border-emerald-300'
                }`}
              >
                <div className="font-medium text-gray-800">{endpoint.label}</div>
                <div className="text-sm text-gray-500 mt-1">{endpoint.url}</div>
                <div className="flex items-center space-x-2 mt-2">
                  <div className={`w-2 h-2 rounded-full ${
                    endpoint.query.isLoading ? 'bg-yellow-400' :
                    endpoint.query.error ? 'bg-red-400' : 'bg-green-400'
                  }`}></div>
                  <span className="text-xs text-gray-500">
                    {endpoint.query.isLoading ? 'Loading...' :
                     endpoint.query.error ? 'Error' : 'Ready'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Request Details */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-4">Request Details</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Endpoint</label>
                <code className="block bg-gray-100 p-2 rounded text-sm font-mono">
                  {endpoints.find(e => e.key === activeEndpoint)?.url}
                </code>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Method</label>
                <span className="text-sm text-gray-600">GET</span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <span className={`text-sm px-2 py-1 rounded ${
                  activeQuery?.isLoading ? 'bg-yellow-100 text-yellow-800' :
                  activeQuery?.error ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                }`}>
                  {activeQuery?.isLoading ? 'Loading' :
                   activeQuery?.error ? 'Error' : 'Success'}
                </span>
              </div>
            </div>
          </div>

          {/* Response Data */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold mb-4">Response</h3>
            {activeQuery?.isLoading && (
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
              </div>
            )}
            {activeQuery?.error && (
              <div className="bg-red-50 border border-red-200 rounded p-4">
                <h4 className="font-medium text-red-800 mb-2">Error</h4>
                <pre className="text-sm text-red-600 whitespace-pre-wrap">
                  {JSON.stringify(activeQuery.error, null, 2)}
                </pre>
              </div>
            )}
            {activeQuery?.data && (
              <div className="bg-gray-50 rounded p-4 max-h-96 overflow-auto">
                <pre className="text-sm text-gray-800 whitespace-pre-wrap">
                  {JSON.stringify(activeQuery.data, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* API Endpoints Summary */}
        <div className="bg-white rounded-lg shadow-sm p-6 mt-8">
          <h3 className="text-lg font-semibold mb-4">API Endpoints Summary</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4">Endpoint</th>
                  <th className="text-left py-3 px-4">URL</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Data Count</th>
                </tr>
              </thead>
              <tbody>
                {endpoints.map((endpoint) => (
                  <tr key={endpoint.key} className="border-b">
                    <td className="py-3 px-4 font-medium">{endpoint.label}</td>
                    <td className="py-3 px-4">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {endpoint.url}
                      </code>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs ${
                        endpoint.query.isLoading ? 'bg-yellow-100 text-yellow-800' :
                        endpoint.query.error ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {endpoint.query.isLoading ? 'Loading' :
                         endpoint.query.error ? 'Error' : 'Ready'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {endpoint.query.data ? (
                        Array.isArray(endpoint.query.data) ? endpoint.query.data.length :
                        (endpoint.query.data as any).results ? (endpoint.query.data as any).results.length : 1
                      ) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default APITestPage;

