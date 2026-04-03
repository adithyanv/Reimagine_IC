'use client';

import React, { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import {
  ChevronDown,
  ChevronRight,
  Database,
  Code,
  Zap,
  Users,
  GitBranch,
  User,
  Briefcase,
  Box,
  MapPin,
  Lightbulb,
  Play,
  Copy,
} from 'lucide-react';

interface Entity {
  id: string;
  name: string;
  type: 'field' | 'relationship' | 'measure';
  dataType: string;
}

interface TreeNode {
  id: string;
  name: string;
  icon: React.ComponentType<{ size: number }>;
  children: TreeNode[];
}

const treeStructure: TreeNode[] = [
  {
    id: 'dmo',
    name: 'Data Model Objects (DMOs)',
    icon: Database,
    children: [
      { id: 'dmo-1', name: 'Individual', icon: User, children: [] },
      { id: 'dmo-2', name: 'Account', icon: Briefcase, children: [] },
      { id: 'dmo-3', name: 'Opportunity', icon: Box, children: [] },
    ],
  },
  {
    id: 'dlo',
    name: 'Data Lake Objects (DLOs)',
    icon: Database,
    children: [
      { id: 'dlo-1', name: 'Events', icon: Zap, children: [] },
      { id: 'dlo-2', name: 'Transactions', icon: Code, children: [] },
    ],
  },
  {
    id: 'ci',
    name: 'Calculated Insights',
    icon: Zap,
    children: [
      { id: 'ci-1', name: 'Customer LTV', icon: Lightbulb, children: [] },
      { id: 'ci-2', name: 'Churn Risk', icon: Lightbulb, children: [] },
      { id: 'ci-3', name: 'Segment Size', icon: Lightbulb, children: [] },
    ],
  },
  {
    id: 'seg',
    name: 'Segments',
    icon: Users,
    children: [
      { id: 'seg-1', name: 'High Value Customers', icon: Users, children: [] },
      { id: 'seg-2', name: 'At Risk', icon: Users, children: [] },
    ],
  },
  {
    id: 'prof',
    name: 'Profiles',
    icon: User,
    children: [
      { id: 'prof-1', name: 'Individual Profile', icon: User, children: [] },
      { id: 'prof-2', name: 'Account Profile', icon: Briefcase, children: [] },
    ],
  },
  {
    id: 'dg',
    name: 'Data Graphs',
    icon: GitBranch,
    children: [
      { id: 'dg-1', name: 'Relationship Graph', icon: GitBranch, children: [] },
    ],
  },
];

const mockFields: Entity[] = [
  { id: '1', name: 'individual_id', type: 'field', dataType: 'String' },
  { id: '2', name: 'first_name', type: 'field', dataType: 'String' },
  { id: '3', name: 'email', type: 'field', dataType: 'String' },
  { id: '4', name: 'created_date', type: 'field', dataType: 'DateTime' },
  { id: '5', name: 'total_revenue', type: 'measure', dataType: 'Number' },
];

const mockQueryResults = [
  { individual_id: 'IND001', first_name: 'John', email: 'john@example.com', created_date: '2023-01-15', total_revenue: '$15,234' },
  { individual_id: 'IND002', first_name: 'Jane', email: 'jane@example.com', created_date: '2023-02-20', total_revenue: '$28,456' },
  { individual_id: 'IND003', first_name: 'Bob', email: 'bob@example.com', created_date: '2023-03-10', total_revenue: '$9,823' },
];

const TreeItem = ({
  node,
  expanded,
  onToggle,
  onSelect,
}: {
  node: TreeNode;
  expanded: boolean;
  onToggle: () => void;
  onSelect: () => void;
}) => {
  const Icon = node.icon;

  return (
    <div>
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-2 px-2 py-1 hover:bg-slate-100 rounded text-left text-sm"
      >
        {node.children.length > 0 ? (
          <div className="text-slate-600">
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </div>
        ) : (
          <div className="w-4" />
        )}
        <Icon size={14} className="text-slate-600" />
        <span
          className="text-slate-900 font-medium flex-1"
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          {node.name}
        </span>
      </button>

      {expanded && node.children.length > 0 && (
        <div className="ml-2 border-l border-slate-300 space-y-1">
          {node.children.map((child) => (
            <TreeItem key={child.id} node={child} expanded={false} onToggle={() => {}} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
};

export default function ExplorerPage() {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['dmo', 'dlo', 'ci', 'seg', 'prof', 'dg']));
  const [selectedEntity, setSelectedEntity] = useState<string>('Individual');
  const [activeTab, setActiveTab] = useState<'schema' | 'query' | 'profile' | 'graph'>('schema');
  const [sqlQuery, setSqlQuery] = useState('SELECT * FROM Individual WHERE created_date > CURRENT_DATE - 30');

  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Data Explorer</h1>
          <p className="text-slate-600 mt-2">Explore your data model and execute queries</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-250px)]">
          {/* Left - Entity Tree */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 h-full overflow-auto">
              <h2 className="font-semibold text-slate-900 mb-4">Entities</h2>
              <div className="space-y-1">
                {treeStructure.map((node) => (
                  <TreeItem
                    key={node.id}
                    node={node}
                    expanded={expandedNodes.has(node.id)}
                    onToggle={() => toggleNode(node.id)}
                    onSelect={() => setSelectedEntity(node.name)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right - Tabbed Content */}
          <div className="lg:col-span-3 flex flex-col">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              {/* Tabs */}
              <div className="flex border-b border-slate-200">
                {[
                  { id: 'schema', label: 'Schema' },
                  { id: 'query', label: 'Query' },
                  { id: 'profile', label: 'Profile' },
                  { id: 'graph', label: 'Graph' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition ${
                      activeTab === tab.id
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Content */}
              <div className="flex-1 overflow-auto">
                {activeTab === 'schema' && (
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">{selectedEntity} Schema</h3>
                    <div className="space-y-2">
                      {mockFields.map((field) => (
                        <div key={field.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-sm text-slate-900">{field.name}</p>
                              <p className="text-xs text-slate-600 mt-1">Type: {field.dataType}</p>
                            </div>
                            <span className={`text-xs font-semibold px-2 py-1 rounded ${
                              field.type === 'measure'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {field.type}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'query' && (
                  <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">SQL Query</label>
                      <textarea
                        value={sqlQuery}
                        onChange={(e) => setSqlQuery(e.target.value)}
                        className="w-full p-3 border border-slate-300 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                        rows={6}
                      />
                    </div>

                    <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                      <Play size={16} />
                      Run Query
                    </button>

                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 mb-3">Results</h3>
                      <div className="overflow-x-auto border border-slate-200 rounded-lg">
                        <table className="w-full text-sm">
                          <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                              {Object.keys(mockQueryResults[0]).map((key) => (
                                <th key={key} className="px-4 py-2 text-left text-xs font-semibold text-slate-900">
                                  {key}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {mockQueryResults.map((row, idx) => (
                              <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50">
                                {Object.values(row).map((value, cellIdx) => (
                                  <td key={cellIdx} className="px-4 py-2 text-slate-900">
                                    {value}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'profile' && (
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">{selectedEntity} Profile</h3>
                    <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
                      <p className="text-slate-600">
                        This is a unified customer profile view. It combines data from multiple sources into a single consolidated record.
                      </p>
                      <div className="mt-4 space-y-2">
                        <div className="p-2 bg-white rounded border border-slate-200">
                          <p className="text-xs text-slate-600">ID: CUST-12345</p>
                        </div>
                        <div className="p-2 bg-white rounded border border-slate-200">
                          <p className="text-xs text-slate-600">Status: Active</p>
                        </div>
                        <div className="p-2 bg-white rounded border border-slate-200">
                          <p className="text-xs text-slate-600">Last Interaction: 2 hours ago</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'graph' && (
                  <div className="p-6 flex items-center justify-center min-h-[300px]">
                    <div className="text-center">
                      <GitBranch size={48} className="mx-auto text-slate-400 mb-4" />
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">Data Relationship Graph</h3>
                      <p className="text-slate-600 text-sm">
                        Graph visualization would be rendered here using D3.js or similar library
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
