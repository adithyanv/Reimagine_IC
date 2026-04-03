/**
 * Pipeline configuration types for the 9-step data preparation workflow
 */

/**
 * Uploaded file metadata
 */
export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  sizeInMB: number;
  mimeType: string;
  uploadedAt: string;
  status: 'UPLOADING' | 'UPLOADED' | 'PROCESSING' | 'FAILED';
  rowCount?: number;
  columnCount?: number;
}

/**
 * Step 1: File Upload & Data Source
 */
export interface FileSourceConfig {
  uploadedFiles: UploadedFile[];
  dataSourceType: 'FILE' | 'DATABASE' | 'API' | 'DATASTREAM';
  connectionString?: string;
  apiEndpoint?: string;
  credentials?: {
    username?: string;
    password?: string;
    apiKey?: string;
    token?: string;
  };
}

/**
 * Step 2: Parsing Strategy & Options
 */
export type ParsingStrategy = 'AUTO_DETECT' | 'CSV' | 'JSON' | 'PARQUET' | 'XLSX' | 'XML' | 'CUSTOM';

export interface ParsingOptions {
  hasHeaderRow: boolean;
  delimiter?: string;
  encoding: 'UTF-8' | 'ISO-8859-1' | 'UTF-16';
  skipRows: number;
  maxRowsToInfer: number;
  nullValues: string[];
  treatEmptyAsNull: boolean;
}

export interface ParsingConfig {
  strategy: ParsingStrategy;
  options: ParsingOptions;
  customDelimiter?: string;
  dateFormat?: string;
  numberFormat?: string;
  quote?: string;
  escape?: string;
}

/**
 * Step 3: Pre-Processing Configuration
 */
export interface PreProcessingConfig {
  removeHeaders: boolean;
  removeDuplicates: boolean;
  deduplicationStrategy: 'EXACT_MATCH' | 'FUZZY_MATCH' | 'ML_BASED';
  standardizeDataTypes: boolean;
  normalizeWhitespace: boolean;
  removeEmptyRows: boolean;
  removeEmptyColumns: boolean;
  handleMissingValues: 'REMOVE_ROW' | 'FILL_MEAN' | 'FILL_MEDIAN' | 'FILL_MODE' | 'FILL_FORWARD' | 'FILL_CUSTOM';
  customFillValue?: string;
  lowercaseText: boolean;
  removeSpecialCharacters: boolean;
  languageDetection: boolean;
  detectedLanguages?: string[];
}

/**
 * Step 4: Chunking Strategy & Parameters
 */
export type ChunkingStrategy = 'FIXED_SIZE' | 'SEMANTIC' | 'HIERARCHICAL' | 'SENTENCE' | 'PARAGRAPH' | 'PAGE' | 'CUSTOM';

export interface ChunkingParams {
  strategy: ChunkingStrategy;
  maxChunkSize: number;
  overlapSize: number;
  minChunkSize: number;
  splitOnNewlines: boolean;
  splitOnSentences: boolean;
  keepMetadata: boolean;
  preserveSourceLocation: boolean;
}

export interface ChunkingConfig {
  params: ChunkingParams;
  targetFieldsToChunk: string[];
  concatenationDelimiter: string;
  enableSmartBreaks: boolean;
  prioritizeFields?: string[];
}

/**
 * Step 5: Embedding Configuration
 */
export interface EmbeddingConfig {
  provider: 'OPENAI' | 'ANTHROPIC' | 'HUGGINGFACE' | 'COHERE' | 'CUSTOM';
  modelName: string;
  embeddingDimension: number;
  batchSize: number;
  maxTokensPerRequest: number;
  useCache: boolean;
  enableDimensionalityReduction: boolean;
  reductionDimension?: number;
  normalizeEmbeddings: boolean;
  customEndpoint?: string;
  apiKey?: string;
}

/**
 * Step 6: Post-Processing Configuration
 */
export interface PostProcessingConfig {
  denoiseEmbeddings: boolean;
  outlierDetectionMethod: 'IQR' | 'ZSCORE' | 'ISOLATION_FOREST' | 'NONE';
  outlierThreshold: number;
  clusterEmbeddings: boolean;
  clusteringMethod?: 'KMEANS' | 'DBSCAN' | 'HIERARCHICAL';
  numberOfClusters?: number;
  validateQuality: boolean;
  qualityMetrics: ('COHERENCE' | 'COVERAGE' | 'REDUNDANCY' | 'CONSISTENCY')[];
  qualityThreshold: number;
  removeOutliers: boolean;
  balanceChunks: boolean;
}

/**
 * Step 7: Metadata Configuration
 */
export interface MetadataConfig {
  extractMetadata: boolean;
  metadataFields: Array<{
    fieldName: string;
    extractionMethod: 'HEADER' | 'REGEX' | 'CUSTOM_RULE' | 'ML_EXTRACTION';
    extractionRule?: string;
  }>;
  includeSourceDocument: boolean;
  includePageNumber: boolean;
  includeChunkIndex: boolean;
  includeTimestamp: boolean;
  customMetadata: Record<string, any>;
  filterByMetadata: Array<{
    field: string;
    operator: 'EQUALS' | 'CONTAINS' | 'GREATER_THAN' | 'LESS_THAN' | 'IN';
    value: any;
  }>;
}

/**
 * Step 8: Persona Configuration
 */
export interface PersonaConfig {
  personas: Array<{
    id: string;
    name: string;
    description: string;
    systemPrompt: string;
    temperature: number;
    maxTokens: number;
    topP: number;
    frequencyPenalty: number;
    presencePenalty: number;
    stopSequences: string[];
    retrievalParameters: {
      maxResults: number;
      similarityThreshold: number;
      reranker: boolean;
      rerankerModel?: string;
    };
  }>;
  defaultPersona: string;
}

/**
 * Step 9: Code Extensions
 */
export interface CodeExtension {
  id: string;
  name: string;
  type: 'PREPROCESSOR' | 'POSTPROCESSOR' | 'TRANSFORMER' | 'VALIDATOR' | 'CUSTOM';
  language: 'PYTHON' | 'JAVASCRIPT' | 'SQL';
  code: string;
  enabled: boolean;
  inputs?: string[];
  outputs?: string[];
  dependencies?: string[];
  description?: string;
}

/**
 * Full Pipeline Configuration combining all 9 steps
 */
export interface PipelineConfig {
  id: string;
  name: string;
  description?: string;
  status: 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  createdAt: string;
  lastModified: string;
  createdBy: string;

  // Step 1: File Upload & Data Source
  fileSource: FileSourceConfig;

  // Step 2: Parsing Strategy
  parsing: ParsingConfig;

  // Step 3: Pre-Processing
  preprocessing: PreProcessingConfig;

  // Step 4: Chunking
  chunking: ChunkingConfig;

  // Step 5: Embedding
  embedding: EmbeddingConfig;

  // Step 6: Post-Processing
  postprocessing: PostProcessingConfig;

  // Step 7: Metadata
  metadata: MetadataConfig;

  // Step 8: Personas
  personas: PersonaConfig;

  // Step 9: Code Extensions
  codeExtensions: CodeExtension[];

  // Pipeline execution
  currentStep: number;
  completedSteps: number[];
  executionStats?: {
    totalChunks: number;
    totalEmbeddings: number;
    processingTimeMs: number;
    errorCount: number;
  };
}

/**
 * Chunk preview for visualization
 */
export interface ChunkPreview {
  id: string;
  text: string;
  tokens: number;
  metadata: Record<string, any>;
  sourceFile: string;
  sourcePage?: number;
  embedding?: number[];
}

/**
 * Embedding visualization point
 */
export interface EmbeddingPoint {
  x: number;
  y: number;
  clusterId: number;
  chunkId: string;
  text?: string;
}

/**
 * Test case for RAG evaluation
 */
export interface TestCase {
  id: string;
  question: string;
  expectedAnswer: string;
  passed?: boolean;
  actualAnswer?: string;
  retrievedChunks?: Array<{
    chunkId: string;
    text: string;
    relevanceScore: number;
  }>;
  confidence?: number;
  executedAt?: string;
}

/**
 * Pipeline step status
 */
export interface PipelineStepStatus {
  step: number;
  name: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'SKIPPED';
  progress: number;
  errorMessage?: string;
  startedAt?: string;
  completedAt?: string;
  duration?: number;
}
