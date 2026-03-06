import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  trendColor?: 'green' | 'red' | 'gray';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, subtext, icon: Icon, trendColor }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col items-center justify-center text-center hover:border-blue-200 transition-colors">
      {Icon && (
        <Icon className="w-5 h-5 text-gray-400 mb-2" />
      )}
      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</h4>
      <div className={`text-2xl font-bold ${
        trendColor === 'green' ? 'text-success' : 
        trendColor === 'red' ? 'text-danger' : 
        'text-gray-900'
      }`}>
        {value}
      </div>
      {subtext && (
        <p className="text-xs text-gray-400 mt-1 font-medium">{subtext}</p>
      )}
    </div>
  );
};

export default StatCard;
