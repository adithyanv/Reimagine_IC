'use client';

import React from 'react';
import { Layout } from '@/components/layout/Layout';
import { Zap, FileText, Database, Edit, ArrowRight, Plus } from 'lucide-react';

interface Configuration {
  id: string;
  name: string;
  status: 'Live' | 'Draft' | 'Error';
  updated: string;
}

const mockConfigurations: Configuration[] = [
  { id: '1', name: 'E-commerce Product Search', status: 'Live', updated: '2 hours ago' },
  { id: '2', name: 'Customer Support Pipeline', status: 'Live', updated: '5 hours ago' },
  { id: '3', name: 'Internal Knowledge Base', status: 'Draft', updated: '1 day ago' },
  { id: '4', name: 'Sales Enablement Index', status: 'Error', updated: '3 days ago' },
  { id: '5', name: 'HR Document Processing', status: 'Draft', updated: '1 week ago' },
];

const getStatusBadgeStyles = (status: string) => {
  switch (status) {
    case 'Live':
      return 'bg-green-100 text-green-800 border border-green-300';
    case 'Draft':
      return 'bg-yellow-100 text-yellow-800 border border-yellow-300';
    case 'Error':
      return 'bg-red-100 text-red-800 border border-red-300';
    default:
      return 'bg-slate-100 text-slate-800 border border-slate-300';
  }
};

const StatCard = ({
  icon: Icon,
  label,
  value,
  borderColor,
}: {
  icon: React.ComponentType<{ size: number }>;
  label: string;
  value: string | number;
  borderColor: string;
}) => (
  <div className={`bg-white rounded-lg shadow-sm p-6 border-l-4 ${borderColor}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <p className="text-3xl font-bold text-slate-900 mt-2">{value}</p>
      </div>
      <Icon size={40} className="text-slate-400" />
    </div>
  </div>
);

export default function Dashboard() {
  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 mt-2">Overview of your intelligent context configurations</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            icon={Zap}
            label="Active Pipelines"
            value="12"
            borderColor="border-blue-500"
          />
          <StatCard
            icon={Database}
            label="Search Indexes"
            value="5"
            borderColor="border-purple-500"
          />
          <StatCard
            icon={FileText}
            label="Documents Processed"
            value="1,247"
            borderColor="border-emerald-500"
          />
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              <Plus size={18} />
              New Pipeline
            </button>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-900 rounded-lg hover:bg-slate-200 transition">
              <FileText size={18} />
              Upload Documents
            </button>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-900 rounded-lg hover:bg-slate-200 transition">
              <Zap size={18} />
              Run Test
            </button>
          </div>
        </div>

        {/* Recent Configurations */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Recent Configurations</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Updated</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {mockConfigurations.map((config) => (
                  <tr key={config.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{config.name}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeStyles(config.status)}`}>
                        {config.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{config.updated}</td>
                    <td className="px-6 py-4">
                      <button className="inline-flex items-center gap-2 px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition">
                        <Edit size={16} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
