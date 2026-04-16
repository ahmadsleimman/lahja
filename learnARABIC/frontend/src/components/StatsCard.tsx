import { StarIcon as StarOutlineIcon } from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';
import React from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  iconBgColor?: string;
  iconColor?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onClick?: () => void;
}

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  iconBgColor = 'bg-primary-100',
  iconColor = 'text-primary-600',
  trend,
  onClick
}) => {
  return (
    <div
      className={`bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all ${onClick ? 'cursor-pointer' : ''
        }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
          {subtitle && (
            <p className="text-xs text-gray-500">{subtitle}</p>
          )}
          {trend && (
            <div className={`flex items-center text-xs mt-1 ${trend.isPositive ? 'text-green-600' : 'text-red-600'
              }`}>
              <span>{trend.isPositive ? 'â†‘' : 'â†“'}</span>
              <span className="ml-1">{Math.abs(trend.value)}%</span>
              <span className="ml-1 text-gray-500">vs last period</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 ${iconBgColor} rounded-xl flex items-center justify-center ${iconColor}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;

// Specific Stats Card Components
export const SessionStatsCard: React.FC<{
  total: number;
  completed: number;
  upcoming: number;
  cancelled: number;
}> = ({ total, completed, upcoming, cancelled }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Session Overview</h3>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Total Sessions</span>
          <span className="font-semibold text-gray-900">{total}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Completed</span>
          <span className="text-green-600 font-semibold">{completed}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Upcoming</span>
          <span className="text-blue-600 font-semibold">{upcoming}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Cancelled</span>
          <span className="text-gray-500 font-semibold">{cancelled}</span>
        </div>
      </div>
    </div>
  );
};

export const RatingStatsCard: React.FC<{
  rating: number;
  ratingCount: number;
  maxRating?: number;
}> = ({ rating, ratingCount, maxRating = 5 }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Rating</h3>
      <div className="text-center">
        <div className="text-5xl font-bold text-gray-900 mb-2">{rating.toFixed(1)}</div>
        <div className="flex items-center justify-center mb-2">
          {[...Array(maxRating)].map((_, i) => (
            i < Math.floor(rating) ? (
              <StarIcon key={i} className="w-6 h-6 text-amber-400" />
            ) : (
              <StarOutlineIcon key={i} className="w-6 h-6 text-gray-300" />
            )
          ))}
        </div>
        <p className="text-sm text-gray-600">Based on {ratingCount} reviews</p>
      </div>
    </div>
  );
};

export const ProgressStatsCard: React.FC<{
  title: string;
  currentValue: number;
  maxValue: number;
  unit?: string;
  color?: string;
}> = ({ title, currentValue, maxValue, unit = '', color = 'primary' }) => {
  const percentage = (currentValue / maxValue) * 100;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <div className="mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-600">Progress</span>
          <span className={`text-${color}-600 font-semibold`}>
            {currentValue}{unit} / {maxValue}{unit}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`bg-${color}-500 rounded-full h-3 transition-all`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>
      <p className="text-xs text-gray-600 text-center">
        {Math.round(percentage)}% complete
      </p>
    </div>
  );
};

