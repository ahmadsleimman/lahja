import { GlobeAltIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import React from 'react';

interface DialectCardProps {
  dialect: {
    id: string;
    name: string;
    code: string;
    target_level?: string;
    description?: string;
    assigned_lps?: Array<{
      id: string;
      name: string;
      rating: number;
      avatar?: string;
    }>;
  };
  selected?: boolean;
  onSelect?: () => void;
  showLPs?: boolean;
}

const DialectCard: React.FC<DialectCardProps> = ({
  dialect,
  selected = false,
  onSelect,
  showLPs = true
}) => {
  return (
    <div
      className={`border-2 rounded-xl p-6 transition-all cursor-pointer ${selected
          ? 'border-primary-500 bg-primary-50 shadow-lg'
          : 'border-gray-200 bg-white hover:border-primary-300 hover:shadow-md'
        }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 ${selected ? 'bg-primary-100' : 'bg-gray-100'
            }`}>
            <GlobeAltIcon className={`w-6 h-6 ${selected ? 'text-primary-600' : 'text-gray-600'
              }`} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">{dialect.name}</h3>
            <p className="text-sm text-gray-600">{dialect.code.toUpperCase()}</p>
          </div>
        </div>
        {selected && (
          <span className="bg-primary-600 text-white text-xs px-3 py-1 rounded-full font-medium">
            Selected
          </span>
        )}
      </div>

      {dialect.description && (
        <p className="text-sm text-gray-600 mb-4">{dialect.description}</p>
      )}

      {dialect.target_level && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700">Target Level:</span>
            <span className="text-sm font-semibold text-blue-600">{dialect.target_level}</span>
          </div>
        </div>
      )}

      {showLPs && dialect.assigned_lps && dialect.assigned_lps.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center mb-3">
            <UserGroupIcon className="w-4 h-4 text-gray-500 mr-2" />
            <span className="text-xs text-gray-600 font-medium">Recommended Tutors:</span>
          </div>
          <div className="space-y-2">
            {dialect.assigned_lps.slice(0, 3).map((lp) => (
              <div key={lp.id} className="flex items-center p-2 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                  {lp.avatar ? (
                    <img src={lp.avatar} alt={lp.name} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span className="text-primary-600 font-semibold text-xs">
                      {lp.name.substring(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{lp.name}</p>
                </div>
                <div className="flex items-center">
                  <span className="text-xs text-amber-600 font-semibold">â­ {lp.rating.toFixed(1)}</span>
                </div>
              </div>
            ))}
            {dialect.assigned_lps.length > 3 && (
              <p className="text-xs text-gray-500 text-center">
                +{dialect.assigned_lps.length - 3} more tutors available
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DialectCard;

// Simple Dialect Badge Component
export const DialectBadge: React.FC<{
  name: string;
  code: string;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
}> = ({ name, code, size = 'md', color = 'primary' }) => {
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  return (
    <span className={`bg-${color}-100 text-${color}-700 rounded-full font-medium ${sizeClasses[size]}`}>
      {name} ({code.toUpperCase()})
    </span>
  );
};

