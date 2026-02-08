'use client';

import { useState } from 'react';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// Generate date numbers for each month (simplified — shows key dates)
const MONTH_DATES: Record<string, number[]> = {
  JAN: [12, 13, 14, 15, 16, 17, 18],
  FEB: [12, 13, 14, 15, 16, 17, 18],
  MAR: [15, 16, 17, 18, 19, 20, 21],
  APR: [19, 20, 21, 22, 23, 24, 25],
  MAY: [22, 23, 24, 25, 26, 27, 28],
  JUN: [24, 25, 26, 27, 28, 29, 30],
  JUL: [25, 26, 27, 28, 29, 30, 31],
  AUG: [1, 2, 3, 4, 5, 6, 7],
  SEP: [1, 2, 3, 4, 5, 6, 7],
  OCT: [1, 2, 3, 4, 5, 6, 7],
  NOV: [3, 4, 5, 6, 7, 8, 9],
  DEC: [5, 6, 7, 8, 9, 10, 11],
};

export default function CalendarStrip() {
  const [activeMonth, setActiveMonth] = useState('JUL');
  const [activeDate, setActiveDate] = useState(25);

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
      {/* Month row */}
      <div className="flex items-center gap-1 mb-3">
        <button className="p-1 text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1 flex items-center justify-between px-2">
          {MONTHS.map((month) => (
            <button
              key={month}
              onClick={() => setActiveMonth(month)}
              className={`text-xs font-semibold px-2 py-1 rounded-md transition-colors ${
                activeMonth === month
                  ? 'text-[#7C3AED] bg-purple-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {month}
            </button>
          ))}
        </div>
        <button className="p-1 text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Date row */}
      <div className="flex items-center justify-center gap-2">
        {(MONTH_DATES[activeMonth] || []).map((date) => (
          <button
            key={date}
            onClick={() => setActiveDate(date)}
            className={`w-9 h-9 rounded-full text-sm font-medium transition-colors flex items-center justify-center ${
              activeDate === date
                ? 'bg-[#7C3AED] text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {date}
          </button>
        ))}
      </div>
    </div>
  );
}
