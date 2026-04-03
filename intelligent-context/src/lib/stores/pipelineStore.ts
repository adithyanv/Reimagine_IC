import { create } from 'zustand';

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
}

export interface PipelineConfig {
  id: string;
  name: string;
  currentStep: number;

  // Step 1: Upload
  uploadedFiles: UploadedFile[];

  // Step 2: Pre-Process
  preProcess: {
    noiseElimination: boolean;
    languageNormalization: boolean;
    ocrEnabled: boolean;
    captioningEnabled: boolean;
    audioTranscription: boolean;
    codeExtensionHook: string;
  };

  // Step 3: Parse
  parse: {
    strategy: 'auto-detect' | 'text-extraction' | 'ocr' | 'html-aware' | 'multi-modal';
    advancedOptions: {
      preserveFormatting: boolean;
      extractMetadata: boolean;
      handleNestedStructures: boolean;
    };
  };

  // Step 4: Chunk
  chunk: {
    strategy: 'semantic' | 'window-based' | 'fixed-size' | 'raptor' | 'custom-regex';
    chunkSize: number;
    overlap: number;
    minSize: number;
    customRegex: string;
  };

  // Step 5: Embed
  embed: {
    model: string;
    dimensions: number;
    indexingStrategy: 'vector' | 'hybrid' | 'keyword';
    similarityMetric: string;
    topK: number;
  };

  // Step 6: Post-Process
  postProcess: {
    metadataEnrichment: boolean;
    semanticGrouping: boolean;
    raptorChunking: boolean;
    metadataExtraction: {
      title: boolean;
      headings: boolean;
      entities: boolean;
      dates: boolean;
      categories: boolean;
      summarization: boolean;
    };
  };

  // Step 7: Persona
  personas: Persona[];

  // Step 9: Publish
  publish: {
    searchIndexName: string;
    targetDataStream: string;
    enabledPersonas: string[];
  };
}

export interface Persona {
  id: string;
  name: string;
  focusKeywords: string[];
  relevanceWeight: number;
}

interface PipelineStore {
  pipelines: { [key: string]: PipelineConfig };
  currentPipelineId: string;

  initializePipeline: (id: string, name: string) => void;
  getCurrentPipeline: () => PipelineConfig | null;

  setCurrentStep: (step: number) => void;

  // Step mutations
  addUploadedFile: (file: UploadedFile) => void;
  removeUploadedFile: (fileId: string) => void;

  updatePreProcess: (data: Partial<PipelineConfig['preProcess']>) => void;
  updateParse: (data: Partial<PipelineConfig['parse']>) => void;
  updateChunk: (data: Partial<PipelineConfig['chunk']>) => void;
  updateEmbed: (data: Partial<PipelineConfig['embed']>) => void;
  updatePostProcess: (data: Partial<PipelineConfig['postProcess']>) => void;

  addPersona: (persona: Persona) => void;
  updatePersona: (id: string, data: Partial<Persona>) => void;
  removePersona: (id: string) => void;

  updatePublish: (data: Partial<PipelineConfig['publish']>) => void;
}

const defaultConfig = (id: string, name: string): PipelineConfig => ({
  id,
  name,
  currentStep: 1,
  uploadedFiles: [],
  preProcess: {
    noiseElimination: false,
    languageNormalization: false,
    ocrEnabled: false,
    captioningEnabled: false,
    audioTranscription: false,
    codeExtensionHook: '',
  },
  parse: {
    strategy: 'auto-detect',
    advancedOptions: {
      preserveFormatting: false,
      extractMetadata: false,
      handleNestedStructures: false,
    },
  },
  chunk: {
    strategy: 'window-based',
    chunkSize: 512,
    overlap: 50,
    minSize: 100,
    customRegex: '',
  },
  embed: {
    model: 'text-embedding-3-large',
    dimensions: 3072,
    indexingStrategy: 'hybrid',
    similarityMetric: 'cosine',
    topK: 5,
  },
  postProcess: {
    metadataEnrichment: false,
    semanticGrouping: false,
    raptorChunking: false,
    metadataExtraction: {
      title: true,
      headings: true,
      entities: true,
      dates: true,
      categories: true,
      summarization: false,
    },
  },
  personas: [],
  publish: {
    searchIndexName: '',
    targetDataStream: '',
    enabledPersonas: [],
  },
});

export const usePipelineStore = create<PipelineStore>((set, get) => ({
  pipelines: {},
  currentPipelineId: '',

  initializePipeline: (id: string, name: string) => {
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: defaultConfig(id, name),
      },
      currentPipelineId: id,
    }));
  },

  getCurrentPipeline: () => {
    const state = get();
    return state.pipelines[state.currentPipelineId] || null;
  },

  setCurrentStep: (step: number) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          currentStep: step,
        },
      },
    }));
  },

  addUploadedFile: (file: UploadedFile) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          uploadedFiles: [...state.pipelines[id].uploadedFiles, file],
        },
      },
    }));
  },

  removeUploadedFile: (fileId: string) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          uploadedFiles: state.pipelines[id].uploadedFiles.filter(f => f.id !== fileId),
        },
      },
    }));
  },

  updatePreProcess: (data) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          preProcess: { ...state.pipelines[id].preProcess, ...data },
        },
      },
    }));
  },

  updateParse: (data) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          parse: { ...state.pipelines[id].parse, ...data },
        },
      },
    }));
  },

  updateChunk: (data) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          chunk: { ...state.pipelines[id].chunk, ...data },
        },
      },
    }));
  },

  updateEmbed: (data) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          embed: { ...state.pipelines[id].embed, ...data },
        },
      },
    }));
  },

  updatePostProcess: (data) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          postProcess: { ...state.pipelines[id].postProcess, ...data },
        },
      },
    }));
  },

  addPersona: (persona) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          personas: [...state.pipelines[id].personas, persona],
        },
      },
    }));
  },

  updatePersona: (personaId, data) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          personas: state.pipelines[id].personas.map(p =>
            p.id === personaId ? { ...p, ...data } : p
          ),
        },
      },
    }));
  },

  removePersona: (personaId) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          personas: state.pipelines[id].personas.filter(p => p.id !== personaId),
        },
      },
    }));
  },

  updatePublish: (data) => {
    const id = get().currentPipelineId;
    set((state) => ({
      pipelines: {
        ...state.pipelines,
        [id]: {
          ...state.pipelines[id],
          publish: { ...state.pipelines[id].publish, ...data },
        },
      },
    }));
  },
}));
