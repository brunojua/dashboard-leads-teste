import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  LabelList,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';
import { DailyData, Totals } from '../types';
import { formatNumber, formatPercent } from '../utils';
import { Eye, MousePointer2, MonitorPlay, Users } from 'lucide-react';

interface ChartsSectionProps {
  data: DailyData[];
  totals: Totals;
}

const FunnelStep = ({ 
  label, 
  value, 
  subtext, 
  widthPercent, 
  color, 
  icon: Icon,
  isLast = false 
}: { 
  label: string; 
  value: string; 
  subtext?: string;
  widthPercent: string; 
  color: string;
  icon: any;
  isLast?: boolean;
}) => (
  <div className="relative flex flex-col items-center z-10 w-full" style={{ width: widthPercent }}>
    <div className={`w-full bg-white border-2 ${color} rounded-lg p-3 shadow-sm flex flex-col items-center justify-center relative transition-all hover:shadow-md`}>
      <div className="flex items-center gap-2 mb-1 text-gray-500">
        <Icon className="w-4 h-4" />
        <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <span className="text-xl md:text-2xl font-bold text-gray-900">{value}</span>
      {subtext && <span className="text-xs text-gray-400 mt-0.5">{subtext}</span>}
    </div>
  </div>
);

const Connector = ({ label, value }: { label: string; value: string }) => (
  <div className="h-12 w-full flex items-center justify-center relative z-0">
    {/* Line vertical */}
    <div className="absolute h-full w-0.5 bg-gray-200"></div>
    {/* Badge */}
    <div className="relative z-10 bg-gray-50 text-gray-600 text-xs font-medium px-3 py-1 rounded-full border border-gray-200 shadow-sm whitespace-nowrap">
      <span className="font-bold text-gray-800 mr-1">{value}</span> {label}
    </div>
  </div>
);

const ChartsSection: React.FC<ChartsSectionProps> = ({ data, totals }) => {
  // 1. Calculate missing total for Views (not present in 'totais' object in JSON)
  // We sum the daily views to get the absolute number for the funnel step display.
  const totalViews = data.reduce((acc, curr) => acc + curr.viewsPagina, 0);

  // 2. Use API provided metrics directly. DO NOT recalculate frontend side.
  // The backend is the source of truth for these rates.
  const ctr = totals.ctrMedio;
  const connectRate = totals.connectRateMedio;
  const convPage = totals.conversaoPaginaMedio;

  // Data for the Bar Chart comparison
  const funnelMetrics = [
    { name: 'CTR', value: ctr, fill: '#3B82F6' },
    { name: 'Connect Rate', value: connectRate, fill: '#8B5CF6' },
    { name: 'Conv. Página', value: convPage, fill: '#10B981' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Funnel Visualization (Replacing Line Chart) */}
      <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col min-h-[500px]">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">Funil de Conversão</h3>
        
        <div className="flex-1 flex flex-col items-center justify-center relative py-4">
          {/* Background Shape (Trapezoid effect) */}
          <div className="absolute inset-0 z-0 flex justify-center opacity-5 pointer-events-none overflow-hidden">
             <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
                <polygon points="0,0 100,0 65,100 35,100" fill="#3B82F6" />
             </svg>
          </div>

          {/* Step 1: Impressões */}
          <FunnelStep 
            label="Impressões" 
            value={formatNumber(totals.totalImpressoes)} 
            widthPercent="100%"
            color="border-blue-100 bg-blue-50/50"
            icon={Eye}
          />

          {/* Connector 1 */}
          <Connector label="Taxa de Cliques (CTR)" value={formatPercent(ctr)} />

          {/* Step 2: Cliques */}
          <FunnelStep 
            label="Cliques no Link" 
            value={formatNumber(totals.totalCliques)} 
            widthPercent="80%"
            color="border-indigo-100 bg-indigo-50/50"
            icon={MousePointer2}
          />

          {/* Connector 2 */}
          <Connector label="Connect Rate" value={formatPercent(connectRate)} />

          {/* Step 3: Views Página */}
          <FunnelStep 
            label="Visualizações da Página" 
            value={formatNumber(totalViews)} 
            widthPercent="60%"
            color="border-purple-100 bg-purple-50/50"
            icon={MonitorPlay}
          />

          {/* Connector 3 */}
          <Connector label="Conversão da Página" value={formatPercent(convPage)} />

          {/* Step 4: Leads */}
          <FunnelStep 
            label="Leads Gerados" 
            value={formatNumber(totals.totalLeads)} 
            widthPercent="40%"
            color="border-green-200 bg-green-50"
            icon={Users}
            isLast={true}
          />
        </div>
      </div>

      {/* Bar Chart (Funnel Performance Metrics) */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
        <h3 className="text-lg font-semibold text-gray-800 mb-6">Métricas de Qualidade (Médias)</h3>
        <div className="flex-1 min-h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={funnelMetrics}
              margin={{ top: 5, right: 50, left: 40, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
              <XAxis type="number" unit="%" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                axisLine={false} 
                tickLine={false} 
                width={100}
                tick={{ fill: '#4B5563', fontSize: 12, fontWeight: 500 }}
              />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                itemStyle={{ color: '#111827', fontWeight: 600 }}
                formatter={(value: number) => [`${value.toFixed(2)}%`]}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                <LabelList 
                  dataKey="value" 
                  position="right" 
                  formatter={(val: number) => `${val.toFixed(2)}%`} 
                  style={{ fill: '#6B7280', fontSize: '12px', fontWeight: 600 }} 
                />
                {funnelMetrics.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ChartsSection;