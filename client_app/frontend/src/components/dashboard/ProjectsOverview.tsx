'use client';

const stats = [
  { label: 'In progress', value: 32, color: '#F97316' },
  { label: 'Completed', value: 14, color: '#3B82F6' },
  { label: 'Not Started', value: 54, color: '#D1D5DB' },
];

const total = stats.reduce((sum, s) => sum + s.value, 0);

export default function ProjectsOverview() {
  // Calculate conic gradient for donut
  let cumulativePct = 0;
  const gradientStops = stats.map((s) => {
    const start = cumulativePct;
    const pct = (s.value / total) * 100;
    cumulativePct += pct;
    return `${s.color} ${start}% ${cumulativePct}%`;
  });

  const conicGradient = `conic-gradient(${gradientStops.join(', ')})`;

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-bold text-gray-900">Projects Overview</h3>
        <button className="text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </button>
      </div>

      {/* Donut chart */}
      <div className="flex-1 flex items-center justify-center">
        <div className="relative">
          <div
            className="w-36 h-36 rounded-full"
            style={{
              background: conicGradient,
              mask: 'radial-gradient(circle, transparent 55%, black 55%)',
              WebkitMask: 'radial-gradient(circle, transparent 55%, black 55%)',
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{total}</p>
              <p className="text-[10px] text-gray-500">Total</p>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-4">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
            <span className="text-[10px] text-gray-600">
              {s.label} : {s.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
