/**
 * Main application shell with sidebar and top bar
 */

'use client';

import React, { ReactNode } from 'react';
import { useWorkspaceStore } from '@/lib/stores/workspaceStore';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

interface AppShellProps {
  children: ReactNode;
  pageTitle?: string;
}

export default function AppShell({ children, pageTitle = 'Intelligent Context' }: AppShellProps) {
  const { sidebarCollapsed } = useWorkspaceStore();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top bar */}
        <TopBar pageTitle={pageTitle} />

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          <div className="h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
