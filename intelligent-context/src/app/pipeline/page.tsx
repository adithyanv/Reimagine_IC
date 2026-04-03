'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Layout } from '@/components/layout/Layout';
import { Plus, FileText, Calendar, CheckCircle, AlertCircle, Clock, Zap } from 'lucide-react';

interface Pipeline {
  id: string;
  name: string;
  status: 'Active' | 'Draft' | 'Error';
  documentCount: number;
  lastUpdated: string;
  createdAt: string;
}

const mockPipelines: Pipeline[] = [
  {
    id: 'pipe-001',
    name: 'E-commerce Product Search',
    status: 'Active',
    documentCount: 2487,
    lastUpdated: '2 hours ago',
    createdAt: '2024-01-15',
  },
  {
    id: 'pipe-002',
    name: 'Customer Support Pipeline',
    status: 'Active',
    documentCount: 1203,
    lastUpdated: '1 day ago',
    createdAt: '2024-01-10',
  },
  {
    id: 'pipe-003',
    name: 'Internal Knowledge Base',
    status: 'Draft',
    documentCount: 456,
    lastUpdated: '3 days ago',
    createdAt: '2024-01-08',
  },
  {
    id: 'pipe-004',
    name: 'Sales Enablement Index',
    status: 'Error',
    documentCount: 892,
    lastUpdated: '1 week ago',
    createdAt: '2023-12-28',
  },
];

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'Active':
      return <CheckCircle size={20} className="text-green-600" />;
    case 'Draft':
      return <Clock size={20} className="text-yellow-600" />;
    case 'Error':
      return <AlertCircle size={20} className="text-red-600" />;
    default:
      return null;
  }
};

const getStatusStyles = (status: string) => {
  switch (status) {
    case 'Active':
      return 'bg-green-50 border border-green-200';
    case 'Draft':
      return 'bg-yellow-50 border border-yellow-200';
    case 'Error':
      return 'bg-red-50 border border-red-200';
    default:
      return 'bg-slate-50 border border-slate-200';
  }
};

const PipelineCard = ({ pipeline, onClick }: { pipeline: Pipeline; onClick: () => void }) => (
  <div
    onClick={onClick}
    className={`rounded-lg p-6 cursor-pointer transition transform hover:shadow-md hover:scale-105 ${getStatusStyles(pipeline.status)}`}
  >
    <div className="flex items-start justify-between mb-4">
      <h3 className="text-lg font-semibold text-slate-900 flex-1">{pipeline.name}</h3>
      {getStatusIcon(pipeline.status)}
    </div>

    <div className="space-y-2 text-sm text-slate-600">
      <div className="flex items-center gap-2">
        <FileText size={16} />
        <span>{pipeline.documentCount.toLocaleString()} documents</span>
      </div>
      <div className="flex items-center gap-2">
        <Calendar size={16} />
        <span>Updated {pipeline.lastUpdated}</span>
      </div>
    </div>

    <div className="mt-4 pt-4 border-t border-slate-200">
      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
        pipeline.status === 'Active' ? 'bg-green-100 text-green-800' :
        pipeline.status === 'Draft' ? 'bg-yellow-100 text-yellow-800' :
        'bg-red-100 text-red-800'
      }`}>
        {pipeline.status}
      </span>
    </div>
  </div>
);

export default function PipelinePage() {
  const router = useRouter();

  const handlePipelineClick = (id: string) => {
    router.push(`/pipeline/${id}`);
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Pipelines</h1>
            <p className="text-slate-600 mt-2">Manage your data processing pipelines</p>
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
            <Plus size={20} />
            New Pipeline
          </button>
        </div>

        {/* Pipeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mockPipelines.map((pipeline) => (
            <PipelineCard
              key={pipeline.id}
              pipeline={pipeline}
              onClick={() => handlePipelineClick(pipeline.id)}
            />
          ))}
        </div>

        {/* Empty State */}
        {mockPipelines.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-12 text-center">
            <Zap size={48} className="mx-auto text-slate-400 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Pipelines Yet</h3>
            <p className="text-slate-600 mb-6">Create your first pipeline to get started</p>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              <Plus size={20} />
              Create Pipeline
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
