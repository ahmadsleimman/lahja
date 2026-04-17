import { BookOpenIcon, MusicalNoteIcon, ShoppingCartIcon, VideoCameraIcon } from '@heroicons/react/24/solid';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiEndpoints } from '../../config/apiEndpoints';

interface Product {
  id: number;
  uuid: string;
  title: string;
  description: string;
  product_type: string;
  price: string;
  dialect?: {
    id: number;
    name: string;
  };
  file_url?: string;
  preview_url?: string;
  is_active: boolean;
}

const LahjaProductMarketplacePage: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch(apiEndpoints.lahja.products.list);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.filter((p: Product) => p.is_active));
      } else {
        setError('Failed to load products');
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const getProductIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'ebook':
        return <BookOpenIcon className="w-8 h-8" />;
      case 'video':
        return <VideoCameraIcon className="w-8 h-8" />;
      case 'audio':
        return <MusicalNoteIcon className="w-8 h-8" />;
      default:
        return <BookOpenIcon className="w-8 h-8" />;
    }
  };

  const getProductTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'ebook':
        return 'bg-blue-100 text-blue-700';
      case 'video':
        return 'bg-purple-100 text-purple-700';
      case 'audio':
        return 'bg-pink-100 text-pink-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredProducts = products
    .filter(product => {
      if (filterType !== 'all' && product.product_type.toLowerCase() !== filterType.toLowerCase()) {
        return false;
      }
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        return (
          product.title.toLowerCase().includes(search) ||
          product.description.toLowerCase().includes(search) ||
          product.dialect?.name.toLowerCase().includes(search)
        );
      }
      return true;
    });

  const handlePurchase = async (productId: number) => {
    // In a real implementation, this would handle payment
    alert('Payment integration coming soon!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F5F0]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-primary-600 font-medium">Loading marketplace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F5F0] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-600 hover:text-gray-900 mb-4 flex items-center"
          >
            &larr; Back to Dashboard
          </button>

          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            ðŸ›’ Learning Materials Marketplace
          </h1>
          <p className="text-xl text-gray-600">
            Discover eBooks, videos, and audio resources to enhance your Arabic learning
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Products
              </label>
              <input
                type="text"
                placeholder="Search by title, description, or dialect..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Type
              </label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="all">All Types</option>
                <option value="ebook">eBooks</option>
                <option value="video">Videos</option>
                <option value="audio">Audio</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-center">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">ðŸ“¦</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm ? 'Try adjusting your search terms' : 'Check back soon for new materials'}
            </p>
            <button
              onClick={() => { setSearchTerm(''); setFilterType('all'); }}
              className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden"
              >
                {/* Product Image/Icon */}
                <div className="h-48 bg-gradient-to-br from-primary-400 to-teal-500 flex items-center justify-center text-white">
                  {getProductIcon(product.product_type)}
                </div>

                {/* Product Details */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getProductTypeColor(product.product_type)}`}>
                      {product.product_type}
                    </span>
                    {product.dialect && (
                      <span className="text-sm text-gray-600">
                        {product.dialect.name}
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2">
                    {product.title}
                  </h3>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {product.description}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div>
                      <span className="text-2xl font-bold text-gray-900">
                        ${product.price}
                      </span>
                    </div>
                    <button
                      onClick={() => handlePurchase(product.id)}
                      className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium flex items-center gap-2"
                    >
                      <ShoppingCartIcon className="w-4 h-4" />
                      Purchase
                    </button>
                  </div>

                  {product.preview_url && (
                    <button
                      onClick={() => window.open(product.preview_url, '_blank')}
                      className="mt-3 w-full py-2 text-primary-600 hover:text-primary-700 font-medium text-sm"
                    >
                      Preview
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-6 text-center">
            <div className="text-4xl mb-3">ðŸ“š</div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Expert Content</h3>
            <p className="text-gray-600 text-sm">
              All materials created by native speakers and experienced teachers
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 text-center">
            <div className="text-4xl mb-3">ðŸ’³</div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Secure Payment</h3>
            <p className="text-gray-600 text-sm">
              Your purchases are protected with encrypted payment processing
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 text-center">
            <div className="text-4xl mb-3">ðŸ“¥</div>
            <h3 className="font-bold text-lg text-gray-900 mb-2">Instant Access</h3>
            <p className="text-gray-600 text-sm">
              Download immediately after purchase and learn at your own pace
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LahjaProductMarketplacePage;

