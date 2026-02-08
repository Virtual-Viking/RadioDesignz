'use client';

import { useState } from 'react';

const sections = ['Basement', 'Conduits layout', 'Attic plan', 'Apt - 1'];

const projects = [
  'Devard Corp Tower',
  'Project : Janice (Willow St.)',
  'World Trade Center (NYC)',
  'Project : Ms. Pettison\'s Apt',
];

export default function FloorPlans() {
  const [activeSection, setActiveSection] = useState('Basement');

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-900">Floor Plans</h3>
        <button className="text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </button>
      </div>

      <div className="flex-1 flex gap-4 min-h-0">
        {/* Left: project info */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Active project */}
          <div className="mb-3">
            <div className="flex items-center gap-1.5 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]" />
              <span className="text-xs font-semibold text-gray-900 truncate">NYC Grand Coup 2+1 BHK</span>
            </div>

            {/* File path */}
            <p className="text-[10px] text-gray-400 truncate mb-3">
              /projects/surveys_projects/nyc_grand_coup_2+1_1na.cdr
            </p>
          </div>

          {/* Sections */}
          <div className="space-y-1 mb-4">
            {sections.map((section) => (
              <button
                key={section}
                onClick={() => setActiveSection(section)}
                className={`w-full text-left px-3 py-1.5 text-xs rounded-lg transition-colors ${
                  activeSection === section
                    ? 'bg-purple-50 text-[#7C3AED] font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {section}
              </button>
            ))}
          </div>

          {/* Project list */}
          <div className="space-y-1.5">
            {projects.map((project) => (
              <div key={project} className="flex items-start gap-1.5">
                <span className="w-1 h-1 rounded-full bg-gray-400 mt-1.5 flex-shrink-0" />
                <span className="text-[11px] text-gray-600">{project}</span>
              </div>
            ))}
          </div>

          <button className="text-xs text-gray-500 hover:text-gray-700 mt-2 flex items-center gap-1">
            See More
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {/* Right: floor plan preview */}
        <div className="w-44 h-44 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-center flex-shrink-0 self-center">
          {/* Placeholder blueprint grid */}
          <div className="w-36 h-36 relative">
            <svg viewBox="0 0 150 150" className="w-full h-full text-red-400 opacity-60">
              {/* Simple floor plan lines */}
              <rect x="10" y="10" width="130" height="130" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <line x1="10" y1="50" x2="80" y2="50" stroke="currentColor" strokeWidth="1" />
              <line x1="80" y1="10" x2="80" y2="90" stroke="currentColor" strokeWidth="1" />
              <line x1="80" y1="90" x2="140" y2="90" stroke="currentColor" strokeWidth="1" />
              <line x1="40" y1="50" x2="40" y2="140" stroke="currentColor" strokeWidth="1" />
              <line x1="10" y1="100" x2="40" y2="100" stroke="currentColor" strokeWidth="1" />
              <rect x="90" y="20" width="40" height="25" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3" />
              <rect x="15" y="60" width="20" height="35" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3" />
              {/* Dimension lines */}
              <text x="55" y="8" fontSize="6" fill="currentColor">12.5m</text>
              <text x="145" y="75" fontSize="6" fill="currentColor" transform="rotate(90, 145, 75)">8.2m</text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
