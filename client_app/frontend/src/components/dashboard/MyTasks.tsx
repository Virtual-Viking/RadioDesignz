'use client';

import { useState } from 'react';

interface Task {
  id: number;
  title: string;
  status: 'ongoing' | 'urgent';
  expanded?: boolean;
  detail?: string;
  date?: string;
}

const TASKS: Task[] = [
  { id: 1, title: 'Update Metamask Wallet', status: 'ongoing', expanded: true, detail: 'Review the latest transaction for all crypto & check balance also. Transfer 60% of all currency to savings wallet.\n\nFollow up for remaining withdrawals.', date: '09-01-2026' },
  { id: 2, title: 'BrightBridge Updates', status: 'ongoing' },
  { id: 3, title: 'Upload Recce Files with Pro...', status: 'ongoing' },
  { id: 4, title: 'Lunch Meeting with Pfizer Cl...', status: 'ongoing' },
  { id: 5, title: 'Finish 97Design - work on Pr...', status: 'ongoing' },
];

const URGENT_TASKS: Task[] = [
  { id: 6, title: 'Finish 3d extrusion', status: 'urgent' },
  { id: 7, title: 'Submit report : NYC high Ris...', status: 'urgent' },
];

export default function MyTasks() {
  const [activeTab, setActiveTab] = useState<'today' | 'tomorrow'>('today');
  const [expandedId, setExpandedId] = useState<number | null>(1);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-900">My Tasks</h3>
        <button className="text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('today')}
          className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${
            activeTab === 'today' ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Today
        </button>
        <button
          onClick={() => setActiveTab('tomorrow')}
          className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${
            activeTab === 'tomorrow' ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Tomorrow
        </button>
      </div>

      {/* Task list - scrollable */}
      <div className="flex-1 overflow-y-auto space-y-1 pr-1 -mr-1">
        {/* Ongoing section */}
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-xs font-semibold text-orange-500">Ongoing Tasks</span>
        </div>

        {TASKS.map((task) => (
          <div key={task.id}>
            <button
              onClick={() => setExpandedId(expandedId === task.id ? null : task.id)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors text-left"
            >
              <span className="text-xs text-gray-400 font-mono w-5">{String(task.id).padStart(2, '0')}</span>
              <span className="text-xs text-gray-700 flex-1 truncate">{task.title}</span>
              <svg className={`w-3.5 h-3.5 text-gray-400 transition-transform ${expandedId === task.id ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Expanded detail */}
            {expandedId === task.id && task.detail && (
              <div className="mx-3 mb-2 p-3 bg-purple-50 border border-purple-100 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#7C3AED]">{task.title}</span>
                  {task.date && (
                    <span className="text-[10px] text-gray-400 bg-white px-2 py-0.5 rounded">{task.date}</span>
                  )}
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed whitespace-pre-line">{task.detail}</p>
              </div>
            )}
          </div>
        ))}

        {/* Urgent section */}
        <div className="flex items-center gap-2 mt-4 mb-2">
          <span className="w-2 h-2 rounded-full bg-red-500" />
          <span className="text-xs font-semibold text-red-500">Ongoing Tasks</span>
        </div>

        {URGENT_TASKS.map((task) => (
          <button
            key={task.id}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors text-left"
          >
            <span className="text-xs text-gray-400 font-mono w-5">{String(task.id - 5).padStart(2, '0')}</span>
            <span className="text-xs text-gray-700 flex-1 truncate">{task.title}</span>
            <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}
