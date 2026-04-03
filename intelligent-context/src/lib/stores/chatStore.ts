/**
 * Zustand store for chat and RAG testing state
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { TestCase } from '../types/pipeline';

/**
 * Chat message type
 */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations?: Array<{
    source: string;
    text: string;
    relevanceScore: number;
  }>;
  timestamp: string;
  metadata?: Record<string, any>;
}

/**
 * Retrieved chunk for current response
 */
export interface RetrievedChunk {
  id: string;
  text: string;
  relevanceScore: number;
  metadata: Record<string, any>;
  sourceFile?: string;
  sourcePage?: number;
}

/**
 * Chat store state
 */
interface ChatStore {
  // Messages
  messages: ChatMessage[];
  currentResponse?: string;
  isStreaming: boolean;

  // Retrieved chunks for current response
  retrievedChunks: RetrievedChunk[];

  // Test cases
  testCases: TestCase[];
  activeTestCaseId?: string;

  // Settings
  selectedPersonaId: string;
  temperature: number;
  maxTokens: number;
  topP: number;

  // Actions
  addMessage: (message: ChatMessage) => void;
  updateMessage: (messageId: string, updates: Partial<ChatMessage>) => void;
  removeMessage: (messageId: string) => void;
  clearMessages: () => void;

  setCurrentResponse: (response: string) => void;
  appendToCurrentResponse: (text: string) => void;
  setIsStreaming: (isStreaming: boolean) => void;

  setRetrievedChunks: (chunks: RetrievedChunk[]) => void;
  addRetrievedChunk: (chunk: RetrievedChunk) => void;
  clearRetrievedChunks: () => void;

  // Test case management
  addTestCase: (testCase: TestCase) => void;
  updateTestCase: (caseId: string, updates: Partial<TestCase>) => void;
  removeTestCase: (caseId: string) => void;
  setTestCases: (cases: TestCase[]) => void;
  setActiveTestCase: (caseId?: string) => void;

  // Settings
  setSelectedPersona: (personaId: string) => void;
  setTemperature: (temperature: number) => void;
  setMaxTokens: (maxTokens: number) => void;
  setTopP: (topP: number) => void;

  // Session management
  reset: () => void;
}

/**
 * Create the chat store
 */
export const useChatStore = create<ChatStore>()(
  devtools(
    persist(
      (set) => ({
        // Initial state
        messages: [],
        isStreaming: false,
        retrievedChunks: [],
        testCases: [],
        selectedPersonaId: 'default',
        temperature: 0.7,
        maxTokens: 2048,
        topP: 0.9,

        // Message actions
        addMessage: (message) =>
          set((state) => ({
            messages: [...state.messages, message],
          })),

        updateMessage: (messageId, updates) =>
          set((state) => ({
            messages: state.messages.map((msg) =>
              msg.id === messageId ? { ...msg, ...updates } : msg
            ),
          })),

        removeMessage: (messageId) =>
          set((state) => ({
            messages: state.messages.filter((msg) => msg.id !== messageId),
          })),

        clearMessages: () =>
          set({
            messages: [],
            currentResponse: undefined,
            retrievedChunks: [],
          }),

        // Response actions
        setCurrentResponse: (response) =>
          set({ currentResponse: response }),

        appendToCurrentResponse: (text) =>
          set((state) => ({
            currentResponse: (state.currentResponse || '') + text,
          })),

        setIsStreaming: (isStreaming) =>
          set({ isStreaming }),

        // Retrieved chunks
        setRetrievedChunks: (chunks) =>
          set({ retrievedChunks: chunks }),

        addRetrievedChunk: (chunk) =>
          set((state) => ({
            retrievedChunks: [...state.retrievedChunks, chunk],
          })),

        clearRetrievedChunks: () =>
          set({ retrievedChunks: [] }),

        // Test case actions
        addTestCase: (testCase) =>
          set((state) => ({
            testCases: [...state.testCases, testCase],
          })),

        updateTestCase: (caseId, updates) =>
          set((state) => ({
            testCases: state.testCases.map((tc) =>
              tc.id === caseId ? { ...tc, ...updates } : tc
            ),
          })),

        removeTestCase: (caseId) =>
          set((state) => ({
            testCases: state.testCases.filter((tc) => tc.id !== caseId),
          })),

        setTestCases: (cases) =>
          set({ testCases: cases }),

        setActiveTestCase: (caseId) =>
          set({ activeTestCaseId: caseId }),

        // Settings
        setSelectedPersona: (personaId) =>
          set({ selectedPersonaId: personaId }),

        setTemperature: (temperature) =>
          set({ temperature: Math.max(0, Math.min(2, temperature)) }),

        setMaxTokens: (maxTokens) =>
          set({ maxTokens: Math.max(1, maxTokens) }),

        setTopP: (topP) =>
          set({ topP: Math.max(0, Math.min(1, topP)) }),

        // Session management
        reset: () =>
          set({
            messages: [],
            currentResponse: undefined,
            isStreaming: false,
            retrievedChunks: [],
            testCases: [],
            activeTestCaseId: undefined,
            selectedPersonaId: 'default',
            temperature: 0.7,
            maxTokens: 2048,
            topP: 0.9,
          }),
      }),
      {
        name: 'chat-store',
        partialize: (state) => ({
          messages: state.messages,
          testCases: state.testCases,
          selectedPersonaId: state.selectedPersonaId,
          temperature: state.temperature,
          maxTokens: state.maxTokens,
          topP: state.topP,
        }),
      }
    )
  )
);

export default useChatStore;
