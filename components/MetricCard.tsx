import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  currentValue: string;
  targetValue: string;
  percentage: number;
  icon: LucideIcon;
  colorStatus: 'success' | 'warning' | 'danger';
  details: string;
  footerText: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  currentValue,
  targetValue,
  percentage,
  icon: Icon,
  colorStatus,
  details,
  footerText,
}) => {
  
  const getProgressColor = () => {
    switch (colorStatus) {
      case 'success': return 'bg-success';
      case 'warning': return 'bg-warning';
      case 'danger': return 'bg-danger';
      default: return 'bg-primary';
    }
  };

  const getBadgeColor = () => {
    switch (colorStatus) {
      case 'success': return 'bg-green-100 text-green-800 border-green-200';
      case 'warning': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'danger': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col justify-between h-full transition-all hover:shadow-md">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">{title}</h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900">{currentValue}</span>
            <span className="text-sm text-gray-400 font-medium">/ {targetValue}</span>
          </div>
        </div>
        <div className={`p-3 rounded-full ${colorStatus === 'success' ? 'bg-green-50' : colorStatus === 'danger' ? 'bg-red-50' : 'bg-blue-50'}`}>
          <Icon className={`w-6 h-6 ${colorStatus === 'success' ? 'text-green-500' : colorStatus === 'danger' ? 'text-red-500' : 'text-blue-500'}`} />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className={`px-2 py-0.5 rounded text-xs font-semibold border ${getBadgeColor()}`}>
            {percentage.toFixed(1)}%
          </span>
          <span className="text-gray-500 text-xs">{footerText}</span>
        </div>
        
        <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
          <div 
            className={`h-2.5 rounded-full ${getProgressColor()} transition-all duration-500 ease-out`} 
            style={{ width: `${Math.min(percentage, 100)}%` }}
          ></div>
        </div>
        
        <p className="text-xs text-gray-500 pt-1">
          {details}
        </p>
      </div>
    </div>
  );
};

export default MetricCard;
