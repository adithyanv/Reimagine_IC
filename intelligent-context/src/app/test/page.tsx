'use client';

import React, { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Send, MessageCircle, CheckCircle, AlertCircle, FileText, Zap } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface RetrievedChunk {
  id: string;
  content: string;
  relevance: number;
  source: string;
  tokens: number;
}

interface TestCase {
  id: string;
  name: string;
  query: string;
  status: 'pass' | 'fail';
  result: string;
}

const mockMessages: Message[] = [
  {
    id: '1',
    type: 'user',
    content: 'What are the main benefits of using cloud infrastructure?',
    timestamp: '11:22 AM',
  },
  {
    id: '2',
    type: 'assistant',
    content: 'Cloud infrastructure provides several key benefits: scalability, cost efficiency, automatic backups, global availability, and built-in security. Organizations can quickly scale resources up or down based on demand.',
    timestamp: '11:22 AM',
  },
  {
    id: '3',
    type: 'user',
    content: 'Can you explain the cost benefits in more detail?',
    timestamp: '11:23 AM',
  },
  {
    id: '4',
    type: 'assistant',
    content: 'Certainly! Cost benefits include: no upfront capital investment, pay-as-you-go pricing, reduced operational overhead, no need for on-premises infrastructure maintenance, and automatic resource optimization.',
    timestamp: '11:23 AM',
  },
];

const mockRetrievedChunks: RetrievedChunk[] = [
  {
    id: 'chunk-1',
    content: 'Cloud infrastructure provides scalability, allowing organizations to easily adjust resources according to workload demands with automatic scaling.',
    relevance: 0.97,
    source: 'cloud-benefits.pdf',
    tokens: 25,
  },
  {
    id: 'chunk-2',
    content: 'Cost efficiency is achieved through a pay-as-you-go model where organizations only pay for the resources they actually use, eliminating waste.',
    relevance: 0.94,
    source: 'pricing-guide.pdf',
    tokens: 23,
  },
  {
    id: 'chunk-3',
    content: 'Cloud providers handle security updates, patches, and compliance requirements, reducing the security burden on your organization.',
    relevance: 0.89,
    source: 'security-features.pdf',
    tokens: 20,
  },
];

const mockTestCases: TestCase[] = [
  { id: '1', name: 'Cloud Benefits Query', query: 'What are the benefits?', status: 'pass', result: '1.8s response' },
  { id: '2', name: 'Cost Information', query: 'How much does it cost?', status: 'pass', result: '2.1s response' },
  { id: '3', name: 'Security Question', query: 'Is it secure?', status: 'pass', result: '1.5s response' },
  { id: '4', name: 'Implementation Details', query: 'How do I implement it?', status: 'fail', result: 'Limited context' },
  { id: '5', name: 'Compliance Query', query: 'What are compliance features?', status: 'pass', result: '2.2s response' },
];

export default function TestPage() {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [inputValue, setInputValue] = useState('');
  const [retrievedChunks, setRetrievedChunks] = useState<RetrievedChunk[]>(mockRetrievedChunks);
  const [selectedTestCase, setSelectedTestCase] = useState<TestCase | null>(null);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Math.random().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([...messages, newMessage]);
    setInputValue('');

    // Simulate assistant response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: Math.random().toString(),
        type: 'assistant',
        content: 'This is a simulated response based on the retrieved chunks from your knowledge base.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    }, 1500);
  };

  const runTestCase = (testCase: TestCase) => {
    setSelectedTestCase(testCase);
    setInputValue(testCase.query);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Agent Tester</h1>
          <p className="text-slate-600 mt-2">Interactive testing environment for your agent and knowledge base</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-220px)]">
          {/* Left - Chat Interface */}
          <div className="lg:col-span-2 flex flex-col bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-slate-50">
              <div className="flex items-center gap-2">
                <Zap size={20} className="text-blue-600" />
                <div>
                  <h2 className="font-semibold text-slate-900">Agent Chat</h2>
                  <p className="text-xs text-slate-600">Test queries and debug responses</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.type === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                      <MessageCircle size={16} className="text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-sm rounded-lg px-4 py-2 ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-slate-900 rounded-bl-none border border-slate-200'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${message.type === 'user' ? 'text-blue-100' : 'text-slate-600'}`}>
                      {message.timestamp}
                    </p>
                  </div>
                  {message.type === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-slate-700">U</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-slate-200 bg-white">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask a question about the knowledge base..."
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm"
                />
                <button
                  onClick={handleSendMessage}
                  className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>

            {/* Test Cases */}
            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Test Cases</h3>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                {mockTestCases.map((testCase) => (
                  <button
                    key={testCase.id}
                    onClick={() => runTestCase(testCase)}
                    className={`text-left px-3 py-2 rounded text-xs font-medium border transition ${
                      testCase.status === 'pass'
                        ? 'bg-green-50 border-green-200 text-green-900 hover:bg-green-100'
                        : 'bg-red-50 border-red-200 text-red-900 hover:bg-red-100'
                    }`}
                  >
                    <div className="flex items-center gap-1 mb-1">
                      {testCase.status === 'pass' ? (
                        <CheckCircle size={12} />
                      ) : (
                        <AlertCircle size={12} />
                      )}
                      <span className="truncate">{testCase.name}</span>
                    </div>
                    <p className="text-xs opacity-75 truncate">{testCase.result}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right - Retrieval Debug Panel */}
          <div className="flex flex-col bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-purple-50 to-slate-50">
              <h2 className="font-semibold text-slate-900">Retrieval Debug</h2>
              <p className="text-xs text-slate-600 mt-1">Retrieved context chunks</p>
            </div>

            {/* Retrieval Metrics */}
            <div className="p-4 border-b border-slate-200 bg-slate-50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">Chunks Retrieved</span>
                <span className="text-sm font-bold text-slate-900">{retrievedChunks.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">Avg Relevance</span>
                <span className="text-sm font-bold text-slate-900">
                  {(
                    retrievedChunks.reduce((sum, c) => sum + c.relevance, 0) /
                    retrievedChunks.length
                  ).toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">Query Latency</span>
                <span className="text-sm font-bold text-slate-900">245ms</span>
              </div>
            </div>

            {/* Chunks List */}
            <div className="flex-1 overflow-y-auto">
              {retrievedChunks.length === 0 ? (
                <div className="p-4 text-center text-slate-600 text-sm">
                  <FileText size={32} className="mx-auto text-slate-400 mb-2 opacity-50" />
                  <p>No chunks retrieved yet</p>
                </div>
              ) : (
                retrievedChunks.map((chunk, index) => (
                  <div
                    key={chunk.id}
                    className={`p-4 border-b border-slate-200 hover:bg-slate-50 transition ${
                      index === 0 ? 'bg-green-50 border-b border-green-200' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2 flex-1">
                        <FileText size={14} className="text-slate-600 flex-shrink-0" />
                        <span className="text-xs font-semibold text-slate-900 truncate">
                          {chunk.source}
                        </span>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-xs font-bold text-slate-900">
                          {(chunk.relevance * 100).toFixed(0)}%
                        </div>
                      </div>
                    </div>

                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden mb-2">
                      <div
                        className="h-full bg-gradient-to-r from-blue-400 to-blue-600"
                        style={{ width: `${chunk.relevance * 100}%` }}
                      />
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 mb-2">
                      {chunk.content}
                    </p>

                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>{chunk.tokens} tokens</span>
                      <span className={`font-semibold ${index === 0 ? 'text-green-600' : 'text-blue-600'}`}>
                        Rank #{index + 1}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
