import React from 'react';
import { FilterOptions } from '../types';
import { Filter, Search } from 'lucide-react';

interface FilterPanelProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  participantCount: number;
  filteredCount: number;
}

export default function FilterPanel({ 
  filters, 
  onFiltersChange, 
  participantCount, 
  filteredCount 
}: FilterPanelProps) {
  const updateFilter = (key: keyof FilterOptions, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Filter className="w-5 h-5 text-gray-500 mr-2" />
          <h3 className="text-lg font-medium text-gray-900">Filters</h3>
        </div>
        <div className="text-sm text-gray-500">
          {filteredCount} of {participantCount} participants
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Search Username
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={filters.searchUsername || ''}
              onChange={(e) => updateFilter('searchUsername', e.target.value)}
              className="pl-9 w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Filter by username"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Min Total Score
          </label>
          <input
            type="number"
            value={filters.minScore || ''}
            onChange={(e) => updateFilter('minScore', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Max Total Score
          </label>
          <input
            type="number"
            value={filters.maxScore || ''}
            onChange={(e) => updateFilter('maxScore', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="1000"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Min Contests
          </label>
          <input
            type="number"
            value={filters.minContests || ''}
            onChange={(e) => updateFilter('minContests', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Min Problems Solved
          </label>
          <input
            type="number"
            value={filters.minSolved || ''}
            onChange={(e) => updateFilter('minSolved', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Max Avg Time/Problem (min)
          </label>
          <input
            type="number"
            value={filters.maxTimePerProblem || ''}
            onChange={(e) => updateFilter('maxTimePerProblem', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="60"
          />
        </div>
      </div>

      <button
        onClick={() => onFiltersChange({})}
        className="text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
      >
        Clear all filters
      </button>
    </div>
  );
}