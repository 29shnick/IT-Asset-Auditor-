import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Download, Monitor, TriangleAlert, CircleCheck, Clock } from 'lucide-react';
import { FleetHealth } from '../types';
import { generatePdfReport } from '../lib/pdfGenerator';
import { cn } from '../lib/utils';

interface DashboardProps {
  data: FleetHealth;
  onReset: () => void;
}

export function Dashboard({ data, onReset }: DashboardProps) {
  const chartData = [
    { name: 'Healthy', value: data.healthy, color: '#22c55e' },
    { name: 'Expiring Soon', value: data.expiringSoon, color: '#eab308' },
    { name: 'Overdue', value: data.overdue, color: '#ef4444' },
  ].filter(item => item.value > 0);

  return (
    <div className="w-full max-w-6xl mx-auto mt-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Total Fleet Health</h2>
          <p className="text-sm text-gray-500 mt-1">Overview of all hardware assets and warranty status.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onReset}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Upload New CSV
          </button>
          <button
            onClick={() => generatePdfReport(data)}
            className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Export PDF Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          title="Total Assets" 
          value={data.total} 
          icon={<Monitor className="w-5 h-5 text-blue-600" />} 
          className="bg-blue-50/50 border-blue-100"
        />
        <StatCard 
          title="Healthy" 
          value={data.healthy} 
          icon={<CircleCheck className="w-5 h-5 text-green-600" />} 
          className="bg-green-50/50 border-green-100"
        />
        <StatCard 
          title="Expiring Soon" 
          value={data.expiringSoon} 
          icon={<Clock className="w-5 h-5 text-yellow-600" />} 
          className="bg-yellow-50/50 border-yellow-100"
        />
        <StatCard 
          title="Overdue" 
          value={data.overdue} 
          icon={<TriangleAlert className="w-5 h-5 text-red-600" />} 
          className="bg-red-50/50 border-red-100"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Health Distribution</h3>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Overdue Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50">
            <h3 className="text-lg font-medium text-gray-900">Action Required: Overdue Assets</h3>
            <p className="text-sm text-gray-500 mt-1">These devices have exceeded their 3-year warranty lifecycle.</p>
          </div>
          
          <div className="overflow-x-auto flex-1">
            {data.overdue === 0 ? (
              <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-gray-500">
                <CircleCheck className="w-12 h-12 text-green-500 mb-3 opacity-50" />
                <p>No overdue assets found.</p>
              </div>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 font-medium">Asset Tag</th>
                    <th className="px-6 py-3 font-medium">Model</th>
                    <th className="px-6 py-3 font-medium">Assigned To</th>
                    <th className="px-6 py-3 font-medium">Purchased</th>
                    <th className="px-6 py-3 font-medium text-right">Overdue By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.assets
                    .filter(a => a.status === 'Overdue')
                    .sort((a, b) => a.daysUntilExpiration - b.daysUntilExpiration) // Most overdue first
                    .map((asset) => (
                    <tr key={asset.assetTag} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-medium text-gray-900">
                        {asset.assetTag}
                      </td>
                      <td className="px-6 py-4 text-gray-700">{asset.model}</td>
                      <td className="px-6 py-4 text-gray-600">{asset.assignedTo}</td>
                      <td className="px-6 py-4 text-gray-500">{asset.purchaseDate}</td>
                      <td className="px-6 py-4 text-right">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          {Math.abs(asset.daysUntilExpiration)} days
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, className }: { title: string, value: number, icon: React.ReactNode, className?: string }) {
  return (
    <div className={cn("p-6 rounded-xl border shadow-sm flex flex-col", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-600">{title}</h3>
        <div className="p-2 bg-white rounded-lg shadow-sm">
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold text-gray-900">{value}</div>
    </div>
  );
}
