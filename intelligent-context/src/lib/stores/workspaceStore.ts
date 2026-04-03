/**
 * Zustand store for workspace global state
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { Theme } from '../types/common';
import { Dataspace } from '../types/common';

/**
 * Workspace store state
 */
interface WorkspaceStore {
  // Dataspace selection
  selectedDataspace: Dataspace | null;
  dataspaces: Dataspace[];

  // UI state
  sidebarCollapsed: boolean;
  theme: Theme;

  // Actions
  setSelectedDataspace: (dataspace: Dataspace) => void;
  setDataspaces: (dataspaces: Dataspace[]) => void;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  reset: () => void;
}

/**
 * Create the workspace store
 */
export const useWorkspaceStore = create<WorkspaceStore>()(
  devtools(
    persist(
      (set) => ({
        // Initial state
        selectedDataspace: null,
        dataspaces: [
          {
            id: 'default',
            name: 'Default Dataspace',
            description: 'Default data space for development',
            owner: 'system',
            createdDate: new Date().toISOString(),
            recordCount: 0,
            status: 'ACTIVE',
          },
        ],
        sidebarCollapsed: false,
        theme: 'light',

        // Actions
        setSelectedDataspace: (dataspace) =>
          set({ selectedDataspace: dataspace }),

        setDataspaces: (dataspaces) => set({ dataspaces }),

        toggleSidebar: () =>
          set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

        setSidebarCollapsed: (collapsed) =>
          set({ sidebarCollapsed: collapsed }),

        toggleTheme: () =>
          set((state) => ({
            theme: state.theme === 'light' ? 'dark' : 'light',
          })),

        setTheme: (theme) => set({ theme }),

        reset: () =>
          set({
            selectedDataspace: null,
            sidebarCollapsed: false,
            theme: 'light',
          }),
      }),
      {
        name: 'workspace-store',
        partialize: (state) => ({
          sidebarCollapsed: state.sidebarCollapsed,
          theme: state.theme,
          selectedDataspace: state.selectedDataspace,
        }),
      }
    )
  )
);

export default useWorkspaceStore;
