import React from 'react';
import { DailyData } from '../types';
import { formatCurrency, formatPercent, formatDate } from '../utils';

interface DataTableProps {
  data: DailyData[];
}

const DataTable: React.FC<DataTableProps> = ({ data }) => {
  // Sort by date descending (newest first)
  const sortedData = [...data].sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

  // Find min/max CPL for highlighting
  const cpls = data.map(d => d.cpl).filter(c => c > 0);
  const minCpl = Math.min(...cpls);
  const maxCpl = Math.max(...cpls);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800">Detalhamento Diário</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
            <tr>
              <th className="px-6 py-4">Data</th>
              <th className="px-6 py-4 text-right">Gasto</th>
              <th className="px-6 py-4 text-right">Impressões</th>
              <th className="px-6 py-4 text-right">CTR</th>
              <th className="px-6 py-4 text-right">Cliques</th>
              <th className="px-6 py-4 text-right">Connect Rate</th>
              <th className="px-6 py-4 text-right">Views Pág.</th>
              <th className="px-6 py-4 text-right">Leads</th>
              <th className="px-6 py-4 text-right">Conv. Pág.</th>
              <th className="px-6 py-4 text-right">CPL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedData.map((row, index) => {
              const isBestCpl = row.cpl === minCpl;
              const isWorstCpl = row.cpl === maxCpl;

              return (
                <tr 
                  key={index} 
                  className={`hover:bg-blue-50/50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}
                >
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                    {formatDate(row.data)}
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-gray-600">
                    {formatCurrency(row.gasto)}
                  </td>
                  <td className="px-6 py-4 text-right text-gray-500">
                    {row.impressoes.toLocaleString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 text-right text-gray-500">
                    {formatPercent(row.ctr)}
                  </td>
                  <td className="px-6 py-4 text-right text-gray-500">
                    {row.cliques}
                  </td>
                  <td className="px-6 py-4 text-right text-gray-500">
                    {formatPercent(row.connectRate)}
                  </td>
                  <td className="px-6 py-4 text-right text-gray-500">
                    {row.viewsPagina}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-primary">
                    {row.leads}
                  </td>
                  <td className="px-6 py-4 text-right text-gray-500">
                    {formatPercent(row.conversaoPagina)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`px-2 py-1 rounded-md font-bold ${
                      isBestCpl ? 'bg-green-100 text-green-700' :
                      isWorstCpl ? 'bg-red-100 text-red-700' :
                      'text-gray-700'
                    }`}>
                      {formatCurrency(row.cpl)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {data.length === 0 && (
        <div className="p-8 text-center text-gray-500">
          Nenhum dado disponível.
        </div>
      )}
    </div>
  );
};

export default DataTable;
