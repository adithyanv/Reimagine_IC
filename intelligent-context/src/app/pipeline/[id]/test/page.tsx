'use client';

import React, { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Send, MessageCircle, CheckCircle, AlertCircle, FileText } from 'lucide-react';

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
    content: 'What are the key features of our product?',
    timestamp: '10:15 AM',
  },
  {
    id: '2',
    type: 'assistant',
    content: 'Based on the indexed documents, our product features include: real-time data processing, advanced analytics, seamless integrations, and enterprise-grade security.',
    timestamp: '10:15 AM',
  },
  {
    id: '3',
    type: 'user',
    content: 'Can you provide pricing information?',
    timestamp: '10:16 AM',
  },
  {
    id: '4',
    type: 'assistant',
    content: 'According to our documentation, pricing tiers start at $99/month for the Starter plan and scale up to custom enterprise pricing.',
    timestamp: '10:16 AM',
  },
];

const mockRetrievedChunks: RetrievedChunk[] = [
  {
    id: 'chunk-1',
    content: 'Our product features include real-time data processing, advanced analytics dashboards, seamless third-party integrations, and enterprise-grade security protocols.',
    relevance: 0.98,
    source: 'product-overview.pdf',
    tokens: 28,
  },
  {
    id: 'chunk-2',
    content: 'The Starter plan begins at $99/month with up to 100K API calls and includes basic analytics and email support.',
    relevance: 0.95,
    source: 'pricing.pdf',
    tokens: 22,
  },
  {
    id: 'chunk-3',
    content: 'Enterprise customers receive dedicated account management, custom SLA agreements, and priority technical support.',
    relevance: 0.87,
    source: 'enterprise-guide.pdf',
    tokens: 19,
  },
];

const mockTestCases: TestCase[] = [
  { id: '1', name: 'Product Features Query', query: 'What features are included?', status: 'pass', result: '2.5s response' },
  { id: '2', name: 'Pricing Information', query: 'What is the cost?', status: 'pass', result: '2.1s response' },
  { id: '3', name: 'Support Availability', query: 'Is 24/7 support available?', status: 'fail', result: 'No relevant chunks found' },
  { id: '4', name: 'Integration Support', query: 'What integrations do you support?', status: 'pass', result: '1.9s response' },
];

export default function AgentTesterPage() {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [inputValue, setInputValue] = useState('');
  const [retrievedChunks, setRetrievedChunks] = useState<RetrievedChunk[]>(mockRetrievedChunks);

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
        content: 'This is a simulated response based on the retrieved chunks from your indexed documents.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    }, 1000);
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Agent Tester</h1>
          <p className="text-slate-600 mt-2">Test your pipeline with live queries and debug retrieval</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Left - Chat Interface */}
          <div className="lg:col-span-2 flex flex-col bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            {/* Chat Header */}
            <div className="p-4 border-b border-slate-200">
              <h2 className="font-semibold text-slate-900">Chat</h2>
              <p className="text-xs text-slate-600 mt-1">Test your agent with sample queries</p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs rounded-lg px-4 py-2 ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-slate-100 text-slate-900 rounded-bl-none'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${message.type === 'user' ? 'text-blue-100' : 'text-slate-600'}`}>
                      {message.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-slate-200">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask a question..."
                  className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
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
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Test Cases</h3>
              <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                {mockTestCases.map((testCase) => (
                  <button
                    key={testCase.id}
                    onClick={() => setInputValue(testCase.query)}
                    className={`text-left px-2 py-1 rounded text-xs font-medium border transition ${
                      testCase.status === 'pass'
                        ? 'bg-green-50 border-green-200 text-green-900 hover:bg-green-100'
                        : 'bg-red-50 border-red-200 text-red-900 hover:bg-red-100'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      {testCase.status === 'pass' ? (
                        <CheckCircle size={12} />
                      ) : (
                        <AlertCircle size={12} />
                      )}
                      <span className="truncate">{testCase.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right - Retrieval Debug Panel */}
          <div className="flex flex-col bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-200">
              <h2 className="font-semibold text-slate-900">Retrieved Chunks</h2>
              <p className="text-xs text-slate-600 mt-1">Debug retrieval results</p>
            </div>

            {/* Retrieval Metrics */}
            <div className="p-4 border-b border-slate-200 bg-slate-50 space-y-2">
              <div className="text-xs">
                <span className="font-semibold text-slate-900">Chunks Retrieved:</span>
                <span className="text-slate-600 ml-1">{retrievedChunks.length}</span>
              </div>
              <div className="text-xs">
                <span className="font-semibold text-slate-900">Avg Relevance:</span>
                <span className="text-slate-600 ml-1">
                  {(
                    retrievedChunks.reduce((sum, c) => sum + c.relevance, 0) /
                    retrievedChunks.length
                  ).toFixed(2)}
                </span>
              </div>
              <div className="text-xs">
                <span className="font-semibold text-slate-900">Query Time:</span>
                <span className="text-slate-600 ml-1">245ms</span>
              </div>
            </div>

            {/* Chunks List */}
            <div className="flex-1 overflow-y-auto">
              {retrievedChunks.map((chunk, index) => (
                <div
                  key={chunk.id}
                  className={`p-3 border-b border-slate-200 hover:bg-slate-50 transition ${
                    index === 0 ? 'bg-green-50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <FileText size={14} className="text-slate-600 flex-shrink-0" />
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {chunk.source}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-900">
                        {(chunk.relevance * 100).toFixed(0)}%
                      </div>
                      <div className="h-1 w-12 bg-slate-200 rounded-full mt-1 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${chunk.relevance * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mb-2">
                    {chunk.content}
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>{chunk.tokens} tokens</span>
                    <span className="text-blue-600 font-semibold">Rank #{index + 1}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
