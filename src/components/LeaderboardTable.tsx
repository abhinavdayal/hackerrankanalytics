import React, { useState, useMemo, MouseEvent } from 'react';
import { ConsolidatedParticipant, ExportColumn } from '../types';
import { Download, Trophy, Clock, Target, X } from 'lucide-react';

interface LeaderboardTableProps {
  participants: ConsolidatedParticipant[];
}

type SortKey = keyof ConsolidatedParticipant | 'minutes_per_problem' | 'total_minutes';

type SortRule = {
  key: SortKey;
  direction: 'asc' | 'desc';
};

export default function LeaderboardTable({ participants }: LeaderboardTableProps) {
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportColumns, setExportColumns] = useState<ExportColumn[]>([
    { key: 'hackerrank_username', label: 'Username', selected: true },
    { key: 'name', label: 'Name', selected: true },
    { key: 'email', label: 'Email', selected: true },
    { key: 'phone', label: 'Phone', selected: false },
    { key: 'total_contests', label: 'Contests', selected: true },
    { key: 'total_solved', label: 'Problems Solved', selected: true },
    { key: 'total_student_score', label: 'Total Score', selected: true },
    { key: 'avg_score_percentage', label: 'Score %', selected: true },
    { key: 'best_rank', label: 'Best Rank', selected: true },
    { key: 'avg_time_per_problem', label: 'Avg Time/Problem (sec)', selected: false },
    { key: 'total_time_taken', label: 'Total Time (sec)', selected: false },
  ]);

  const [extraExportColumns, setExtraExportColumns] = useState<{
    key: 'minutes_per_problem' | 'total_minutes';
    label: string;
    selected: boolean;
  }[]>([
    { key: 'minutes_per_problem', label: 'Avg Time/Problem (min)', selected: true },
    { key: 'total_minutes', label: 'Total Time (min)', selected: true },
  ]);

  const [sortRules, setSortRules] = useState<SortRule[]>([
    { key: 'total_student_score', direction: 'desc' },
  ]);

  const sortedParticipants = useMemo(() => {
    const copy = [...participants];
    const getValue = (p: ConsolidatedParticipant, key: SortKey): number | string => {
      if (key === 'minutes_per_problem') return p.avg_time_per_problem / 60;
      if (key === 'total_minutes') return p.total_time_taken / 60;
      return p[key as keyof ConsolidatedParticipant] as unknown as number | string;
    };
    copy.sort((a, b) => {
      for (const rule of sortRules) {
        const va = getValue(a, rule.key);
        const vb = getValue(b, rule.key);
        if (typeof va === 'number' && typeof vb === 'number') {
          if (va !== vb) return rule.direction === 'asc' ? va - vb : vb - va;
        } else {
          const sa = String(va).toLowerCase();
          const sb = String(vb).toLowerCase();
          if (sa !== sb) return rule.direction === 'asc' ? sa.localeCompare(sb) : sb.localeCompare(sa);
        }
      }
      return 0;
    });
    return copy;
  }, [participants, sortRules]);

  const handleExport = () => {
    const selectedBaseKeys = exportColumns
      .filter(col => col.selected)
      .map(col => col.key as keyof ConsolidatedParticipant);

    const includeMinutesPerProblem = extraExportColumns.find(c => c.key === 'minutes_per_problem')?.selected;
    const includeTotalMinutes = extraExportColumns.find(c => c.key === 'total_minutes')?.selected;

    const headers = [
      ...selectedBaseKeys,
      ...(includeMinutesPerProblem ? ['minutes_per_problem'] : []),
      ...(includeTotalMinutes ? ['total_minutes'] : []),
    ] as string[];

    const rows = sortedParticipants.map(p => {
      const baseValues = selectedBaseKeys.map(k => p[k]);
      const extras: (string | number)[] = [];
      if (includeMinutesPerProblem) extras.push((p.avg_time_per_problem / 60).toFixed(2));
      if (includeTotalMinutes) extras.push((p.total_time_taken / 60).toFixed(0));
      return [...baseValues, ...extras];
    });

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leaderboard-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExportModal(false);
  };

  const toggleColumn = (index: number) => {
    const updated = [...exportColumns];
    updated[index].selected = !updated[index].selected;
    setExportColumns(updated);
  };

  const toggleExtraColumn = (index: number) => {
    const updated = [...extraExportColumns];
    updated[index].selected = !updated[index].selected;
    setExtraExportColumns(updated);
  };

  const requestSort = (e: MouseEvent, key: SortKey) => {
    const isShift = e.shiftKey;
    setSortRules(prev => {
      const existingIndex = prev.findIndex(r => r.key === key);
      if (existingIndex >= 0) {
        const updated = [...prev];
        const current = updated[existingIndex];
        const nextDir = current.direction === 'asc' ? 'desc' : 'asc';
        updated[existingIndex] = { ...current, direction: nextDir };
        return updated;
      }
      if (isShift) {
        return [...prev, { key, direction: 'asc' }];
      }
      return [{ key, direction: 'asc' }];
    });
  };

  const clearSort = () => setSortRules([]);

  const getSortIndicator = (key: SortKey) => {
    const idx = sortRules.findIndex(r => r.key === key);
    if (idx === -1) return '↕';
    const dir = sortRules[idx].direction === 'asc' ? '▲' : '▼';
    return `${dir}${sortRules.length > 1 ? ` ${idx + 1}` : ''}`;
  };

  const SortHeader = ({ label, sortKey }: { label: string; sortKey: SortKey }) => (
    <button
      onClick={(e) => requestSort(e, sortKey)}
      className="inline-flex items-center text-left group"
      title="Click to sort, Shift+Click to add as secondary sort"
    >
      <span>{label}</span>
      <span className="ml-1 text-gray-400 group-hover:text-gray-600">
        {getSortIndicator(sortKey)}
      </span>
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Consolidated Leaderboard</h2>
        <div className="flex items-center space-x-2">
          {sortRules.length > 0 && (
            <button
              onClick={clearSort}
              className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
              title="Clear sorting"
            >
              Clear sort
            </button>
          )}
          <button
            onClick={() => setShowExportModal(true)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="w-5 h-5 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <SortHeader label="Rank" sortKey="best_rank" />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <SortHeader label="Participant" sortKey="name" />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <SortHeader label="Performance" sortKey="total_student_score" />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <SortHeader label="Statistics" sortKey="total_solved" />
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedParticipants.map((participant, index) => (
                <tr key={participant.hackerrank_username} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {index < 3 && (
                        <Trophy className={`w-5 h-5 mr-2 ${
                          index === 0 ? 'text-yellow-500' : 
                          index === 1 ? 'text-gray-400' : 'text-amber-600'
                        }`} />
                      )}
                      <span className="text-lg font-bold text-gray-900">
                        #{index + 1}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-gray-900">
                        {participant.name || participant.hackerrank_username}
                      </div>
                      <div className="text-sm text-gray-500">
                        @{participant.hackerrank_username}
                      </div>
                      {participant.email && participant.email !== 'NA' && (
                        <div className="text-xs text-gray-400">
                          {participant.email}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <Target className="w-4 h-4 text-indigo-500 mr-2" />
                        <span className="text-sm font-medium text-gray-900">
                          {participant.total_student_score.toFixed(1)} pts
                        </span>
                        <span className="ml-2 text-xs text-gray-500">
                          ({participant.avg_score_percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {participant.total_solved} problems solved
                      </div>
                      <div className="text-xs text-gray-500">
                        {participant.total_contests} contests • Best rank: #{participant.best_rank}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-sm text-gray-600">
                        <Clock className="w-4 h-4 mr-1" />
                        {(participant.avg_time_per_problem / 60).toFixed(1)} min/problem
                      </div>
                      <div className="text-xs text-gray-500">
                        Total: {(participant.total_time_taken / 60).toFixed(0)} minutes
                      </div>
                      <div className="text-xs text-gray-500">
                        Easy: {participant.total_easy} • Medium: {participant.total_medium}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Export Options</h3>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 mb-6">
              <p className="text-sm text-gray-600">Select columns to include in export:</p>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {exportColumns.map((column, index) => (
                  <label key={column.key} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={column.selected}
                      onChange={() => toggleColumn(index)}
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">{column.label}</span>
                  </label>
                ))}
                <div className="h-px bg-gray-200 my-2" />
                {extraExportColumns.map((column, index) => (
                  <label key={column.key} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={column.selected}
                      onChange={() => toggleExtraColumn(index)}
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">{column.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowExportModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExport}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Export CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}