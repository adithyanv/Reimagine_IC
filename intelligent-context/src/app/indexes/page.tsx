'use client';

import React, { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import {
  ChevronDown,
  ChevronUp,
  Search,
  Settings,
  Activity,
  Zap,
  Plus,
} from 'lucide-react';

interface SearchIndex {
  id: string;
  name: string;
  type: 'Hybrid' | 'Vector' | 'Keyword';
  chunks: number;
  status: 'healthy' | 'warning' | 'error';
  updated: string;
}

interface QueryResult {
  id: string;
  title: string;
  content: string;
  relevance: number;
}

const mockIndexes: SearchIndex[] = [
  { id: 'idx-1', name: 'Product Knowledge', type: 'Hybrid', chunks: 2847, status: 'healthy', updated: '2 hours ago' },
  { id: 'idx-2', name: 'Support Articles', type: 'Vector', chunks: 1453, status: 'healthy', updated: '1 day ago' },
  { id: 'idx-3', name: 'Sales Resources', type: 'Keyword', chunks: 892, status: 'warning', updated: '3 days ago' },
  { id: 'idx-4', name: 'Internal Wiki', type: 'Hybrid', chunks: 3102, status: 'error', updated: '1 week ago' },
];

const mockQueryResults: QueryResult[] = [
  {
    id: '1',
    title: 'Product Features Overview',
    content: 'Our platform provides real-time data processing and advanced analytics capabilities...',
    relevance: 0.98,
  },
  {
    id: '2',
    title: 'Feature Documentation',
    content: 'The analytics module includes dashboard creation, real-time metrics, and custom reporting...',
    relevance: 0.92,
  },
  {
    id: '3',
    title: 'Implementation Guide',
    content: 'To implement analytics tracking, configure the SDK and enable event collection...',
    relevance: 0.87,
  },
];

const IndexRow = ({ index, isExpanded, onToggle }: { index: SearchIndex; isExpanded: boolean; onToggle: () => void }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 border-green-300 text-green-800';
      case 'warning':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'error':
        return 'bg-red-100 border-red-300 text-red-800';
      default:
        return 'bg-slate-100 border-slate-300 text-slate-800';
    }
  };

  const getStatusDot = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-600';
      case 'warning':
        return 'bg-yellow-600';
      case 'error':
        return 'bg-red-600';
      default:
        return 'bg-slate-400';
    }
  };

  return (
    <>
      <tr className="border-b border-slate-200 hover:bg-slate-50">
        <td className="px-6 py-4">
          <button onClick={onToggle} className="text-slate-600 hover:text-slate-900">
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </td>
        <td className="px-6 py-4 text-sm font-medium text-slate-900">{index.name}</td>
        <td className="px-6 py-4 text-sm text-slate-600">
          <span className="px-2 py-1 bg-slate-100 rounded text-xs font-semibold">{index.type}</span>
        </td>
        <td className="px-6 py-4 text-sm text-slate-600">{index.chunks.toLocaleString()}</td>
        <td className="px-6 py-4 text-sm">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${getStatusDot(index.status)}`} />
            <span className={`px-2 py-1 rounded text-xs font-semibold border ${getStatusColor(index.status)}`}>
              {index.status}
            </span>
          </div>
        </td>
        <td className="px-6 py-4 text-sm text-slate-600">{index.updated}</td>
      </tr>

      {isExpanded && (
        <tr className="bg-slate-50 border-b border-slate-200">
          <td colSpan={6} className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Configuration Tab */}
              <div className="bg-white rounded-lg p-4 border border-slate-200">
                <h3 className="font-semibold text-sm text-slate-900 mb-3 flex items-center gap-2">
                  <Settings size={16} />
                  Configuration
                </h3>
                <div className="space-y-2 text-xs text-slate-600">
                  <p>Type: {index.type}</p>
                  <p>Chunks: {index.chunks.toLocaleString()}</p>
                  <p>Embedding: text-embedding-3</p>
                  <p>Indexing: Hybrid</p>
                </div>
              </div>

              {/* Health Tab */}
              <div className="bg-white rounded-lg p-4 border border-slate-200">
                <h3 className="font-semibold text-sm text-slate-900 mb-3 flex items-center gap-2">
                  <Activity size={16} />
                  Health
                </h3>
                <div className="space-y-2 text-xs text-slate-600">
                  <p>CPU: 45%</p>
                  <p>Memory: 62%</p>
                  <p>Query P95: 150ms</p>
                  <p>Uptime: 99.98%</p>
                </div>
              </div>

              {/* Query Tester Tab */}
              <div className="bg-white rounded-lg p-4 border border-slate-200">
                <h3 className="font-semibold text-sm text-slate-900 mb-3 flex items-center gap-2">
                  <Zap size={16} />
                  Query Tester
                </h3>
                <input
                  type="text"
                  placeholder="Test query..."
                  className="w-full px-2 py-1 border border-slate-300 rounded text-xs mb-2"
                />
                <button className="w-full px-2 py-1 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700">
                  Run Query
                </button>
              </div>

              {/* Linked Streams Tab */}
              <div className="bg-white rounded-lg p-4 border border-slate-200">
                <h3 className="font-semibold text-sm text-slate-900 mb-3">Linked Streams</h3>
                <div className="space-y-1 text-xs text-slate-600">
                  <p className="bg-slate-100 rounded px-2 py-1">Production Stream</p>
                  <p className="bg-slate-100 rounded px-2 py-1">Staging Stream</p>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

export default function IndexesPage() {
  const [expandedIndex, setExpandedIndex] = useState<string | null>(null);
  const [queryInput, setQueryInput] = useState('');
  const [queryResults, setQueryResults] = useState<QueryResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleQuery = () => {
    setHasSearched(true);
    setQueryResults(mockQueryResults);
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Search Indexes</h1>
            <p className="text-slate-600 mt-2">Manage and monitor your search indexes</p>
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
            <Plus size={20} />
            New Index
          </button>
        </div>

        {/* Quick Query Section */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Query</h2>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Test a query across all indexes..."
              className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              onClick={handleQuery}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Search size={18} />
              Search
            </button>
          </div>

          {hasSearched && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Results ({queryResults.length})</h3>
              {queryResults.map((result) => (
                <div key={result.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 cursor-pointer transition">
                  <div className="flex items-start justify-between mb-1">
                    <h4 className="font-medium text-sm text-slate-900">{result.title}</h4>
                    <span className="text-xs font-semibold text-slate-900 bg-slate-200 rounded px-2 py-1">
                      {(result.relevance * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-2">{result.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Indexes Table */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">Indexes</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    &nbsp;
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Chunks</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Updated</th>
                </tr>
              </thead>
              <tbody>
                {mockIndexes.map((index) => (
                  <IndexRow
                    key={index.id}
                    index={index}
                    isExpanded={expandedIndex === index.id}
                    onToggle={() =>
                      setExpandedIndex(expandedIndex === index.id ? null : index.id)
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
