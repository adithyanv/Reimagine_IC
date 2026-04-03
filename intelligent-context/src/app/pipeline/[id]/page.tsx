'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Layout } from '@/components/layout/Layout';
import { usePipelineStore, UploadedFile } from '@/lib/stores/pipelineStore';
import {
  ChevronRight,
  ChevronLeft,
  Upload,
  Settings,
  FileText,
  Layers,
  Sparkles,
  Sliders,
  User,
  BarChart3,
  Send,
  Plus,
  X,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';

const STEPS = [
  { number: 1, title: 'Upload', icon: Upload },
  { number: 2, title: 'Pre-Process', icon: Settings },
  { number: 3, title: 'Parse', icon: FileText },
  { number: 4, title: 'Chunk', icon: Layers },
  { number: 5, title: 'Embed', icon: Sparkles },
  { number: 6, title: 'Post-Process', icon: Sliders },
  { number: 7, title: 'Persona', icon: User },
  { number: 8, title: 'Test', icon: BarChart3 },
  { number: 9, title: 'Publish', icon: Send },
];

const mockChunks = [
  { id: '1', content: 'The quick brown fox jumps over the lazy dog...', tokens: 45, confidence: 0.98 },
  { id: '2', content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...', tokens: 52, confidence: 0.95 },
  { id: '3', content: 'Data extraction is a complex process that requires careful planning...', tokens: 38, confidence: 0.92 },
];

const ChunkDistributionChart = () => {
  const data = [
    { range: '0-100', count: 12 },
    { range: '100-200', count: 28 },
    { range: '200-300', count: 35 },
    { range: '300-400', count: 18 },
    { range: '400-500', count: 7 },
  ];

  const maxCount = Math.max(...data.map(d => d.count));

  return (
    <div className="bg-white rounded-lg p-4 border border-slate-200 mt-4">
      <h3 className="font-semibold text-sm text-slate-900 mb-4">Chunk Size Distribution</h3>
      <div className="space-y-2">
        {data.map((item) => (
          <div key={item.range} className="flex items-center gap-2">
            <span className="text-xs text-slate-600 w-16">{item.range}</span>
            <div className="flex-1 h-6 bg-slate-100 rounded relative overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded"
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-slate-900 w-8">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const StepIndicator = ({
  step,
  isActive,
  isCompleted,
}: {
  step: (typeof STEPS)[0];
  isActive: boolean;
  isCompleted: boolean;
}) => {
  const Icon = step.icon;
  return (
    <div
      className={`flex flex-col items-center gap-2 p-3 rounded-lg transition cursor-pointer ${
        isActive
          ? 'bg-blue-100 border-2 border-blue-600'
          : isCompleted
            ? 'bg-green-100 border-2 border-green-600'
            : 'bg-slate-100 border-2 border-slate-300'
      }`}
    >
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
          isActive
            ? 'bg-blue-600 text-white'
            : isCompleted
              ? 'bg-green-600 text-white'
              : 'bg-slate-400 text-white'
        }`}
      >
        {step.number}
      </div>
      <span className="text-xs font-semibold text-slate-900 text-center">{step.title}</span>
    </div>
  );
};

// Step Components
const Step1Upload = ({ config }: { config: any }) => {
  const store = usePipelineStore();
  const [dragActive, setDragActive] = React.useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    for (let i = 0; i < Math.min(files.length, 3); i++) {
      const file = files[i];
      store.addUploadedFile({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        uploadedAt: new Date().toLocaleString(),
      });
    }
  };

  return (
    <div className="space-y-4">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-12 text-center transition ${
          dragActive
            ? 'border-blue-600 bg-blue-50'
            : 'border-slate-300 bg-slate-50 hover:border-slate-400'
        }`}
      >
        <Upload size={48} className="mx-auto text-slate-400 mb-3" />
        <p className="text-sm font-semibold text-slate-900">Drag and drop your files here</p>
        <p className="text-xs text-slate-600 mt-1">or click to browse</p>
      </div>

      {config.uploadedFiles.length > 0 && (
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="font-semibold text-sm text-slate-900 mb-3">Uploaded Files ({config.uploadedFiles.length})</h3>
          <div className="space-y-2">
            {config.uploadedFiles.map((file: UploadedFile) => (
              <div key={file.id} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                <div className="flex items-center gap-2">
                  <FileText size={16} className="text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">{file.name}</p>
                    <p className="text-xs text-slate-600">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>
                <button
                  onClick={() => store.removeUploadedFile(file.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Step2PreProcess = ({ config }: { config: any }) => {
  const store = usePipelineStore();

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100">
          <input
            type="checkbox"
            checked={config.preProcess.noiseElimination}
            onChange={(e) =>
              store.updatePreProcess({ noiseElimination: e.target.checked })
            }
            className="w-4 h-4"
          />
          <span className="font-medium text-slate-900">Noise Elimination</span>
        </label>
        <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100">
          <input
            type="checkbox"
            checked={config.preProcess.languageNormalization}
            onChange={(e) =>
              store.updatePreProcess({ languageNormalization: e.target.checked })
            }
            className="w-4 h-4"
          />
          <span className="font-medium text-slate-900">Language Normalization</span>
        </label>
        <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100">
          <input
            type="checkbox"
            checked={config.preProcess.ocrEnabled}
            onChange={(e) =>
              store.updatePreProcess({ ocrEnabled: e.target.checked })
            }
            className="w-4 h-4"
          />
          <span className="font-medium text-slate-900">Image Understanding (OCR)</span>
        </label>
        <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100">
          <input
            type="checkbox"
            checked={config.preProcess.captioningEnabled}
            onChange={(e) =>
              store.updatePreProcess({ captioningEnabled: e.target.checked })
            }
            className="w-4 h-4"
          />
          <span className="font-medium text-slate-900">Image Captioning</span>
        </label>
        <label className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100">
          <input
            type="checkbox"
            checked={config.preProcess.audioTranscription}
            onChange={(e) =>
              store.updatePreProcess({ audioTranscription: e.target.checked })
            }
            className="w-4 h-4"
          />
          <span className="font-medium text-slate-900">Audio Transcription</span>
        </label>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <label className="block text-sm font-semibold text-slate-900 mb-2">Code Extension Hook</label>
        <textarea
          value={config.preProcess.codeExtensionHook}
          onChange={(e) =>
            store.updatePreProcess({ codeExtensionHook: e.target.value })
          }
          placeholder="Enter custom code hook..."
          className="w-full p-2 border border-slate-300 rounded text-sm font-mono text-slate-700"
          rows={4}
        />
      </div>
    </div>
  );
};

const Step3Parse = ({ config }: { config: any }) => {
  const store = usePipelineStore();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <h3 className="font-semibold text-sm text-slate-900 mb-3">Parsing Strategy</h3>
        <div className="space-y-2">
          {['auto-detect', 'text-extraction', 'ocr', 'html-aware', 'multi-modal'].map((strategy) => (
            <label key={strategy} className="flex items-center gap-3 p-2 cursor-pointer hover:bg-slate-50 rounded">
              <input
                type="radio"
                name="parseStrategy"
                value={strategy}
                checked={config.parse.strategy === strategy}
                onChange={(e) =>
                  store.updateParse({ strategy: e.target.value as any })
                }
                className="w-4 h-4"
              />
              <span className="font-medium text-slate-900 capitalize">{strategy.replace('-', ' ')}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <h3 className="font-semibold text-sm text-slate-900 mb-3">Advanced Options</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-2 cursor-pointer hover:bg-slate-50 rounded">
            <input
              type="checkbox"
              checked={config.parse.advancedOptions.preserveFormatting}
              onChange={(e) =>
                store.updateParse({
                  advancedOptions: {
                    ...config.parse.advancedOptions,
                    preserveFormatting: e.target.checked,
                  },
                })
              }
              className="w-4 h-4"
            />
            <span className="font-medium text-slate-900">Preserve Formatting</span>
          </label>
          <label className="flex items-center gap-3 p-2 cursor-pointer hover:bg-slate-50 rounded">
            <input
              type="checkbox"
              checked={config.parse.advancedOptions.extractMetadata}
              onChange={(e) =>
                store.updateParse({
                  advancedOptions: {
                    ...config.parse.advancedOptions,
                    extractMetadata: e.target.checked,
                  },
                })
              }
              className="w-4 h-4"
            />
            <span className="font-medium text-slate-900">Extract Metadata</span>
          </label>
          <label className="flex items-center gap-3 p-2 cursor-pointer hover:bg-slate-50 rounded">
            <input
              type="checkbox"
              checked={config.parse.advancedOptions.handleNestedStructures}
              onChange={(e) =>
                store.updateParse({
                  advancedOptions: {
                    ...config.parse.advancedOptions,
                    handleNestedStructures: e.target.checked,
                  },
                })
              }
              className="w-4 h-4"
            />
            <span className="font-medium text-slate-900">Handle Nested Structures</span>
          </label>
        </div>
      </div>
    </div>
  );
};

const Step4Chunk = ({ config }: { config: any }) => {
  const store = usePipelineStore();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <h3 className="font-semibold text-sm text-slate-900 mb-3">Chunking Strategy</h3>
        <div className="space-y-2">
          {['semantic', 'window-based', 'fixed-size', 'raptor', 'custom-regex'].map((strategy) => (
            <label key={strategy} className="flex items-center gap-3 p-2 cursor-pointer hover:bg-slate-50 rounded">
              <input
                type="radio"
                name="chunkStrategy"
                value={strategy}
                checked={config.chunk.strategy === strategy}
                onChange={(e) =>
                  store.updateChunk({ strategy: e.target.value as any })
                }
                className="w-4 h-4"
              />
              <span className="font-medium text-slate-900 capitalize">{strategy.replace('-', ' ')}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">
            Chunk Size: <span className="text-blue-600">{config.chunk.chunkSize}</span>
          </label>
          <input
            type="range"
            min="128"
            max="2048"
            value={config.chunk.chunkSize}
            onChange={(e) => store.updateChunk({ chunkSize: parseInt(e.target.value) })}
            className="w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">
            Overlap: <span className="text-blue-600">{config.chunk.overlap}</span>
          </label>
          <input
            type="range"
            min="0"
            max="200"
            value={config.chunk.overlap}
            onChange={(e) => store.updateChunk({ overlap: parseInt(e.target.value) })}
            className="w-full"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">
            Min Size: <span className="text-blue-600">{config.chunk.minSize}</span>
          </label>
          <input
            type="range"
            min="10"
            max="500"
            value={config.chunk.minSize}
            onChange={(e) => store.updateChunk({ minSize: parseInt(e.target.value) })}
            className="w-full"
          />
        </div>
      </div>

      <ChunkDistributionChart />
    </div>
  );
};

const Step5Embed = ({ config }: { config: any }) => {
  const store = usePipelineStore();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Embedding Model</label>
          <select
            value={config.embed.model}
            onChange={(e) => store.updateEmbed({ model: e.target.value })}
            className="w-full p-2 border border-slate-300 rounded text-sm"
          >
            <option>text-embedding-3-large</option>
            <option>text-embedding-3-small</option>
            <option>text-embedding-ada-002</option>
            <option>bge-large-en-v1.5</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Dimensions</label>
          <input
            type="number"
            value={config.embed.dimensions}
            onChange={(e) => store.updateEmbed({ dimensions: parseInt(e.target.value) })}
            className="w-full p-2 border border-slate-300 rounded text-sm"
            readOnly
          />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <h3 className="font-semibold text-sm text-slate-900 mb-3">Indexing Strategy</h3>
        <div className="space-y-2">
          {['vector', 'hybrid', 'keyword'].map((strategy) => (
            <label key={strategy} className="flex items-center gap-3 p-2 cursor-pointer hover:bg-slate-50 rounded">
              <input
                type="radio"
                name="indexStrategy"
                value={strategy}
                checked={config.embed.indexingStrategy === strategy}
                onChange={(e) =>
                  store.updateEmbed({ indexingStrategy: e.target.value as any })
                }
                className="w-4 h-4"
              />
              <span className="font-medium text-slate-900 capitalize">{strategy}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Similarity Metric</label>
          <select
            value={config.embed.similarityMetric}
            onChange={(e) => store.updateEmbed({ similarityMetric: e.target.value })}
            className="w-full p-2 border border-slate-300 rounded text-sm"
          >
            <option>cosine</option>
            <option>euclidean</option>
            <option>dot-product</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Top-K Results</label>
          <input
            type="number"
            value={config.embed.topK}
            onChange={(e) => store.updateEmbed({ topK: parseInt(e.target.value) })}
            className="w-full p-2 border border-slate-300 rounded text-sm"
            min="1"
            max="100"
          />
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900">Embedding visualization would appear here</p>
      </div>
    </div>
  );
};

const Step6PostProcess = ({ config }: { config: any }) => {
  const store = usePipelineStore();

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
        <label className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 p-2 rounded">
          <input
            type="checkbox"
            checked={config.postProcess.metadataEnrichment}
            onChange={(e) =>
              store.updatePostProcess({ metadataEnrichment: e.target.checked })
            }
            className="w-4 h-4"
          />
          <span className="font-medium text-slate-900">Metadata Enrichment</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 p-2 rounded">
          <input
            type="checkbox"
            checked={config.postProcess.semanticGrouping}
            onChange={(e) =>
              store.updatePostProcess({ semanticGrouping: e.target.checked })
            }
            className="w-4 h-4"
          />
          <span className="font-medium text-slate-900">Semantic Grouping</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 p-2 rounded">
          <input
            type="checkbox"
            checked={config.postProcess.raptorChunking}
            onChange={(e) =>
              store.updatePostProcess({ raptorChunking: e.target.checked })
            }
            className="w-4 h-4"
          />
          <span className="font-medium text-slate-900">Raptor Chunking</span>
        </label>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <h3 className="font-semibold text-sm text-slate-900 mb-3">Metadata Extraction</h3>
        <div className="space-y-2">
          {[
            { key: 'title', label: 'Title' },
            { key: 'headings', label: 'Headings' },
            { key: 'entities', label: 'Entities' },
            { key: 'dates', label: 'Dates' },
            { key: 'categories', label: 'Categories' },
            { key: 'summarization', label: 'Summarization' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-3 p-2 cursor-pointer hover:bg-slate-50 rounded">
              <input
                type="checkbox"
                checked={config.postProcess.metadataExtraction[item.key as any]}
                onChange={(e) =>
                  store.updatePostProcess({
                    metadataExtraction: {
                      ...config.postProcess.metadataExtraction,
                      [item.key]: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4"
              />
              <span className="font-medium text-slate-900">{item.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

const Step7Persona = ({ config }: { config: any }) => {
  const store = usePipelineStore();
  const [newPersonaName, setNewPersonaName] = useState('');

  const defaultPersonas = [
    { id: 'p1', name: 'Sales Rep', keywords: ['sales', 'revenue', 'prospects'], weight: 0.8 },
    { id: 'p2', name: 'Support Agent', keywords: ['issues', 'resolution', 'customer'], weight: 0.9 },
    { id: 'p3', name: 'Engineer', keywords: ['technical', 'implementation', 'architecture'], weight: 0.7 },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {defaultPersonas.map((persona) => (
          <div key={persona.id} className="bg-white rounded-lg border border-slate-200 p-4">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-semibold text-slate-900">{persona.name}</h3>
              <button
                onClick={() => store.addPersona({ id: persona.id, name: persona.name, focusKeywords: persona.keywords, relevanceWeight: persona.weight })}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Add
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-2">
              Keywords: {persona.keywords.join(', ')}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600">Relevance:</span>
              <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600"
                  style={{ width: `${persona.weight * 100}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-slate-900">{(persona.weight * 100).toFixed(0)}%</span>
            </div>
          </div>
        ))}
      </div>

      {config.personas.length > 0 && (
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="font-semibold text-sm text-slate-900 mb-3">Selected Personas ({config.personas.length})</h3>
          <div className="space-y-2">
            {config.personas.map((persona: any) => (
              <div key={persona.id} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                <span className="font-medium text-slate-900">{persona.name}</span>
                <button
                  onClick={() => store.removePersona(persona.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Step8Test = () => {
  const router = useRouter();
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
      <BarChart3 size={48} className="mx-auto text-slate-400 mb-4" />
      <h3 className="text-lg font-semibold text-slate-900 mb-2">Agent Testing</h3>
      <p className="text-slate-600 mb-6">
        Testing is available on the dedicated Agent Tester page where you can interact with your indexed content.
      </p>
      <button
        onClick={() => router.push('/test')}
        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        Go to Agent Tester
        <ChevronRight size={16} />
      </button>
    </div>
  );
};

const Step9Publish = ({ config }: { config: any }) => {
  const store = usePipelineStore();

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-sm text-blue-900 mb-3">Configuration Summary</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p>Documents: {config.uploadedFiles.length} files</p>
          <p>Chunk Strategy: {config.chunk.strategy.replace('-', ' ')}</p>
          <p>Embedding Model: {config.embed.model}</p>
          <p>Indexing: {config.embed.indexingStrategy}</p>
          <p>Personas: {config.personas.length} selected</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Search Index Name</label>
          <input
            type="text"
            value={config.publish.searchIndexName}
            onChange={(e) => store.updatePublish({ searchIndexName: e.target.value })}
            placeholder="e.g., prod-index-2024"
            className="w-full p-2 border border-slate-300 rounded text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Target Data Stream</label>
          <select
            value={config.publish.targetDataStream}
            onChange={(e) => store.updatePublish({ targetDataStream: e.target.value })}
            className="w-full p-2 border border-slate-300 rounded text-sm"
          >
            <option value="">Select a data stream...</option>
            <option value="stream-1">Production Stream</option>
            <option value="stream-2">Staging Stream</option>
            <option value="stream-3">Development Stream</option>
          </select>
        </div>
      </div>

      {config.personas.length > 0 && (
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h3 className="font-semibold text-sm text-slate-900 mb-3">Enable Personas</h3>
          <div className="space-y-2">
            {config.personas.map((persona: any) => (
              <label key={persona.id} className="flex items-center gap-3 p-2 cursor-pointer hover:bg-slate-50 rounded">
                <input
                  type="checkbox"
                  checked={config.publish.enabledPersonas.includes(persona.id)}
                  onChange={(e) => {
                    const enabled = e.target.checked
                      ? [...config.publish.enabledPersonas, persona.id]
                      : config.publish.enabledPersonas.filter((id: string) => id !== persona.id);
                    store.updatePublish({ enabledPersonas: enabled });
                  }}
                  className="w-4 h-4"
                />
                <span className="font-medium text-slate-900">{persona.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <button className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold transition">
        Publish Pipeline
      </button>
    </div>
  );
};

const PreviewPanel = ({ currentStep, config }: { currentStep: number; config: any }) => {
  const [showPreview, setShowPreview] = useState(true);

  if (!showPreview) {
    return (
      <div className="flex items-center justify-center h-full">
        <button
          onClick={() => setShowPreview(true)}
          className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 text-slate-900 rounded hover:bg-slate-200"
        >
          <Eye size={16} />
          Show Preview
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <h2 className="font-semibold text-slate-900">Preview</h2>
        <button
          onClick={() => setShowPreview(false)}
          className="text-slate-600 hover:text-slate-900"
        >
          <EyeOff size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {currentStep <= 3 && (
          <div>
            <h3 className="font-semibold text-sm text-slate-900 mb-3">Document Preview</h3>
            <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600 border border-slate-200">
              <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore...</p>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div>
            <h3 className="font-semibold text-sm text-slate-900 mb-3">Chunk Preview ({mockChunks.length})</h3>
            <div className="space-y-2">
              {mockChunks.map((chunk) => (
                <div key={chunk.id} className="bg-slate-50 rounded-lg p-3 border border-slate-200 text-sm">
                  <p className="text-slate-700 line-clamp-2">{chunk.content}</p>
                  <div className="flex items-center justify-between mt-2 text-xs text-slate-600">
                    <span>{chunk.tokens} tokens</span>
                    <span className="text-green-600 font-semibold">{(chunk.confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentStep === 5 && (
          <div>
            <h3 className="font-semibold text-sm text-slate-900 mb-3">Embedding Visualization</h3>
            <div className="bg-slate-50 rounded-lg p-8 text-center border border-slate-200">
              <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-blue-400 to-blue-600 opacity-50 mb-3" />
              <p className="text-sm text-slate-600">3D embedding space visualization</p>
            </div>
          </div>
        )}

        {(currentStep === 6 || currentStep === 7) && (
          <div>
            <h3 className="font-semibold text-sm text-slate-900 mb-3">
              {currentStep === 6 ? 'Metadata Preview' : 'Persona Configuration'}
            </h3>
            <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600 border border-slate-200">
              {currentStep === 6 ? (
                <ul className="list-disc list-inside space-y-1">
                  <li>Title: Document Title</li>
                  <li>Headings: 3 found</li>
                  <li>Entities: 15 found</li>
                  <li>Categories: Business, Finance</li>
                </ul>
              ) : (
                <p>{config.personas.length} personas configured</p>
              )}
            </div>
          </div>
        )}

        {currentStep === 9 && (
          <div>
            <h3 className="font-semibold text-sm text-slate-900 mb-3">Configuration Summary</h3>
            <div className="bg-slate-50 rounded-lg p-4 text-xs text-slate-600 border border-slate-200 space-y-2">
              <div>
                <p className="font-semibold text-slate-900">Uploaded Files</p>
                <p>{config.uploadedFiles.length} files</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900 mt-2">Processing</p>
                <p>Strategy: {config.chunk.strategy}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900 mt-2">Publishing</p>
                <p>Index: {config.publish.searchIndexName || 'Not set'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default function PipelineBuilderPage() {
  const params = useParams();
  const pipelineId = params.id as string;
  const store = usePipelineStore();
  const config = store.getCurrentPipeline();

  useEffect(() => {
    if (!config) {
      store.initializePipeline(pipelineId, `Pipeline ${pipelineId}`);
    }
  }, []);

  const currentConfig = store.getCurrentPipeline();
  if (!currentConfig) return null;

  const currentStep = currentConfig.currentStep;

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <Step1Upload config={currentConfig} />;
      case 2:
        return <Step2PreProcess config={currentConfig} />;
      case 3:
        return <Step3Parse config={currentConfig} />;
      case 4:
        return <Step4Chunk config={currentConfig} />;
      case 5:
        return <Step5Embed config={currentConfig} />;
      case 6:
        return <Step6PostProcess config={currentConfig} />;
      case 7:
        return <Step7Persona config={currentConfig} />;
      case 8:
        return <Step8Test />;
      case 9:
        return <Step9Publish config={currentConfig} />;
      default:
        return null;
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Pipeline Builder</h1>
          <p className="text-slate-600 mt-2">Configure your data processing pipeline step by step</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Sidebar - Steps */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 sticky top-24">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Pipeline Steps</h3>
              <div className="space-y-2">
                {STEPS.map((step) => (
                  <button
                    key={step.number}
                    onClick={() => store.setCurrentStep(step.number)}
                    className="w-full"
                  >
                    <StepIndicator
                      step={step}
                      isActive={step.number === currentStep}
                      isCompleted={step.number < currentStep}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Center - Step Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900">{STEPS[currentStep - 1].title}</h2>
                <p className="text-sm text-slate-600 mt-1">Step {currentStep} of 9</p>
              </div>

              {renderStepContent()}

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-200">
                <button
                  onClick={() => store.setCurrentStep(Math.max(1, currentStep - 1))}
                  disabled={currentStep === 1}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-900 rounded-lg hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft size={18} />
                  Back
                </button>

                <div className="text-sm font-medium text-slate-600">
                  {currentStep} / 9
                </div>

                <button
                  onClick={() => store.setCurrentStep(Math.min(9, currentStep + 1))}
                  disabled={currentStep === 9}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Next
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Right - Preview Panel */}
          <div className="lg:col-span-1">
            <PreviewPanel currentStep={currentStep} config={currentConfig} />
          </div>
        </div>
      </div>
    </Layout>
  );
}
