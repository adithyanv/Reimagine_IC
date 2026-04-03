'use client';

import React, { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import {
  GitBranch,
  Users,
  Building,
  Package,
  MapPin,
  Lightbulb,
  ChevronRight,
  Zap,
} from 'lucide-react';

interface ExtractionResult {
  id: string;
  type: string;
  count: number;
  confidence: number;
  icon: React.ComponentType<{ size: number }>;
}

interface EntityDetail {
  id: string;
  name: string;
  type: string;
  confidence: number;
  frequency: number;
  relationships: string[];
}

const mockExtractionResults: ExtractionResult[] = [
  { id: '1', type: 'Person', count: 847, confidence: 0.94, icon: Users },
  { id: '2', type: 'Organization', count: 523, confidence: 0.89, icon: Building },
  { id: '3', type: 'Product', count: 412, confidence: 0.91, icon: Package },
  { id: '4', type: 'Location', count: 289, confidence: 0.87, icon: MapPin },
  { id: '5', type: 'Concept', count: 756, confidence: 0.85, icon: Lightbulb },
];

const mockEntityDetails: EntityDetail[] = [
  {
    id: '1',
    name: 'Acme Corporation',
    type: 'Organization',
    confidence: 0.96,
    frequency: 45,
    relationships: ['CEO: John Smith', 'Location: San Francisco', 'Industry: Technology'],
  },
  {
    id: '2',
    name: 'John Smith',
    type: 'Person',
    confidence: 0.93,
    frequency: 38,
    relationships: ['Title: CEO', 'Company: Acme Corporation', 'Location: San Francisco'],
  },
  {
    id: '3',
    name: 'San Francisco',
    type: 'Location',
    confidence: 0.97,
    frequency: 52,
    relationships: ['Contains: Acme Corporation', 'Region: California', 'Country: USA'],
  },
];

const RelationshipItem = ({ type, checked }: { type: string; checked: boolean }) => (
  <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition">
    <input type="checkbox" defaultChecked={checked} className="w-4 h-4" />
    <span className="font-medium text-slate-900">{type}</span>
  </label>
);

export default function KnowledgePage() {
  const [selectedEntity, setSelectedEntity] = useState<EntityDetail | null>(mockEntityDetails[0]);
  const [entityTypeFilters, setEntityTypeFilters] = useState<Set<string>>(
    new Set(['Person', 'Organization', 'Product', 'Location', 'Concept'])
  );

  const toggleEntityType = (type: string) => {
    const newFilters = new Set(entityTypeFilters);
    if (newFilters.has(type)) {
      newFilters.delete(type);
    } else {
      newFilters.add(type);
    }
    setEntityTypeFilters(newFilters);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Knowledge Extraction</h1>
          <p className="text-slate-600 mt-2">Extract and manage entities and relationships from your documents</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Panel */}
          <div className="lg:col-span-1 space-y-6">
            {/* Entity Type Filters */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Entity Types</h2>
              <div className="space-y-2">
                {mockExtractionResults.map((result) => {
                  const Icon = result.icon;
                  const isChecked = entityTypeFilters.has(result.type);
                  return (
                    <label
                      key={result.id}
                      onClick={() => toggleEntityType(result.type)}
                      className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition border ${
                        isChecked
                          ? 'bg-blue-50 border-blue-200 hover:bg-blue-100'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="w-4 h-4"
                      />
                      <Icon size={16} className={isChecked ? 'text-blue-600' : 'text-slate-600'} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-slate-900">{result.type}</p>
                        <p className="text-xs text-slate-600">{result.count} found</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Relationship Filters */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Relationships</h2>
              <div className="space-y-2">
                <RelationshipItem type="Works At" checked={true} />
                <RelationshipItem type="Located In" checked={true} />
                <RelationshipItem type="Founded By" checked={true} />
                <RelationshipItem type="Owns" checked={false} />
                <RelationshipItem type="Competes With" checked={false} />
              </div>
            </div>
          </div>

          {/* Right Panel - Results and Details */}
          <div className="lg:col-span-3 space-y-6">
            {/* Extraction Results Summary */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {mockExtractionResults.map((result) => {
                const Icon = result.icon;
                return (
                  <div
                    key={result.id}
                    className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 hover:border-blue-300 transition cursor-pointer"
                  >
                    <Icon size={24} className="text-blue-600 mb-2" />
                    <p className="text-sm font-semibold text-slate-900">{result.type}</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{result.count}</p>
                    <div className="mt-2 flex items-center gap-1">
                      <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600"
                          style={{ width: `${result.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-900 ml-1">
                        {(result.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Extracted Entities Table */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200">
              <div className="p-6 border-b border-slate-200">
                <h2 className="text-lg font-semibold text-slate-900">Extracted Entities</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Entity</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Confidence</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Frequency</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {mockEntityDetails.map((entity) => (
                      <tr key={entity.id} className="hover:bg-slate-50 transition">
                        <td className="px-6 py-4 font-medium text-slate-900">{entity.name}</td>
                        <td className="px-6 py-4">
                          <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-semibold">
                            {entity.type}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-green-600"
                                style={{ width: `${entity.confidence * 100}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-900">
                              {(entity.confidence * 100).toFixed(0)}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{entity.frequency}x</td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => setSelectedEntity(entity)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition"
                          >
                            View
                            <ChevronRight size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Entity Detail Panel */}
        {selectedEntity && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Entity Details: {selectedEntity.name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-xs text-slate-600 uppercase tracking-wider font-semibold">Type</p>
                <p className="text-lg font-bold text-slate-900 mt-1">{selectedEntity.type}</p>
              </div>
              <div>
                <p className="text-xs text-slate-600 uppercase tracking-wider font-semibold">Confidence Score</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-400 to-blue-600"
                      style={{ width: `${selectedEntity.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-lg font-bold text-slate-900">
                    {(selectedEntity.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-600 uppercase tracking-wider font-semibold">Frequency</p>
                <p className="text-lg font-bold text-slate-900 mt-1">
                  {selectedEntity.frequency} mentions
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-200">
              <h3 className="font-semibold text-slate-900 mb-3">Relationships</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {selectedEntity.relationships.map((rel, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-200"
                  >
                    <GitBranch size={14} className="text-blue-600 flex-shrink-0" />
                    <span className="text-sm text-slate-900">{rel}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Knowledge Graph Placeholder */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-12 text-center">
          <GitBranch size={48} className="mx-auto text-slate-400 mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Knowledge Graph Visualization</h3>
          <p className="text-slate-600">
            An interactive knowledge graph would be rendered here using D3.js or Cytoscape.js showing entity relationships
          </p>
        </div>
      </div>
    </Layout>
  );
}
