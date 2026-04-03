/**
 * Top navigation bar with page title and controls
 */

'use client';

import React, { useState } from 'react';
import { useWorkspaceStore } from '@/lib/stores/workspaceStore';
import { Settings, ChevronDown, Moon, Sun } from 'lucide-react';

interface TopBarProps {
  pageTitle?: string;
}

export default function TopBar({ pageTitle = 'Dashboard' }: TopBarProps) {
  const { selectedDataspace, dataspaces, setSelectedDataspace, theme, toggleTheme } =
    useWorkspaceStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6">
      {/* Left side - Page title */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
          {pageTitle}
        </h1>
        {selectedDataspace && (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {selectedDataspace.name}
          </p>
        )}
      </div>

      {/* Right side - Controls */}
      <div className="flex items-center gap-4">
        {/* Dataspace selector */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            <span className="text-sm font-medium whitespace-nowrap">
              {selectedDataspace?.name || 'Select Dataspace'}
            </span>
            <ChevronDown className="w-4 h-4" />
          </button>

          {/* Dropdown menu */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50">
              <div className="p-2">
                {dataspaces.map((dataspace) => (
                  <button
                    key={dataspace.id}
                    onClick={() => {
                      setSelectedDataspace(dataspace);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded transition-colors ${
                      selectedDataspace?.id === dataspace.id
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                    }`}
                  >
                    <div className="font-medium text-sm">{dataspace.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {dataspace.recordCount} records
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? (
            <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          ) : (
            <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          )}
        </button>

        {/* Settings button */}
        <button
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          aria-label="Settings"
        >
          <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>
      </div>
    </header>
  );
}
