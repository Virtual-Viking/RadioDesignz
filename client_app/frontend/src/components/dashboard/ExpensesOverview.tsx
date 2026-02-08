'use client';

const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL'];

const data = [
  { income: 65, expense: 45 },
  { income: 80, expense: 35 },
  { income: 55, expense: 60 },
  { income: 90, expense: 40 },
  { income: 70, expense: 55 },
  { income: 85, expense: 30 },
  { income: 60, expense: 50 },
];

export default function ExpensesOverview() {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-bold text-gray-900">Expenses Overview</h3>
        <button className="text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </button>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#7C3AED]" />
          <span className="text-xs text-gray-600">Income : </span>
          <span className="text-xs font-semibold text-gray-900">$24,600</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-orange-400" />
          <span className="text-xs text-gray-600">Expense : </span>
          <span className="text-xs font-semibold text-gray-900">$13,290</span>
        </div>
      </div>

      {/* Bar chart */}
      <div className="flex-1 flex items-end gap-3 px-2">
        {data.map((d, i) => (
          <div key={months[i]} className="flex-1 flex flex-col items-center gap-1">
            {/* Bars */}
            <div className="w-full flex gap-0.5 items-end" style={{ height: 100 }}>
              <div
                className="flex-1 bg-[#7C3AED] rounded-t-sm transition-all"
                style={{ height: `${d.income}%` }}
              />
              <div
                className="flex-1 bg-orange-300 rounded-t-sm transition-all"
                style={{ height: `${d.expense}%` }}
              />
            </div>
            {/* Month label */}
            <span className="text-[10px] text-gray-500 mt-1">{months[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
