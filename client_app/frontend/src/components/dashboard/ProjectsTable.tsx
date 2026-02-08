'use client';

interface ProjectRow {
  id: number;
  name: string;
  status: 'active' | 'completed' | 'cancelled' | 'pending';
  statusLabel: string;
  date: string;
  members: string[];
  color: string;
}

const PROJECTS: ProjectRow[] = [
  { id: 1, name: 'P ........', status: 'active', statusLabel: 'Fade color', date: '6/30/2026', members: ['A', 'B', 'C'], color: '#7C3AED' },
  { id: 2, name: 'P ........', status: 'active', statusLabel: 'Fade color', date: '6/30/2026', members: ['D', 'E'], color: '#F97316' },
  { id: 3, name: 'P ........', status: 'completed', statusLabel: 'Completed', date: '5/15/2026', members: ['F', 'G', 'H'], color: '#22C55E' },
  { id: 4, name: 'P Test1', status: 'pending', statusLabel: 'Fade color', date: '6/30/2026', members: ['I', 'J'], color: '#3B82F6' },
  { id: 5, name: 'P Test1', status: 'cancelled', statusLabel: 'Cancelled', date: '4/10/2026', members: ['K'], color: '#EF4444' },
  { id: 6, name: 'P ........', status: 'active', statusLabel: 'Fade color', date: '7/20/2026', members: ['L', 'M', 'N'], color: '#7C3AED' },
  { id: 7, name: 'P ........', status: 'active', statusLabel: 'Fade color', date: '8/01/2026', members: ['O', 'P'], color: '#F97316' },
  { id: 8, name: 'P ........', status: 'pending', statusLabel: 'Fade color', date: '9/15/2026', members: ['Q', 'R'], color: '#3B82F6' },
];

const statusColors: Record<string, string> = {
  active: 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  pending: 'bg-blue-100 text-blue-700',
};

export default function ProjectsTable() {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-900">Projects</h3>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 text-xs font-medium text-[#7C3AED] bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
            Create New
          </button>
          <button className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            Share
          </button>
        </div>
      </div>

      {/* Table header */}
      <div className="grid grid-cols-12 gap-2 px-2 mb-2">
        <div className="col-span-1" />
        <div className="col-span-3 text-[10px] text-gray-400 font-medium">Project</div>
        <div className="col-span-2 text-[10px] text-gray-400 font-medium">Calendar</div>
        <div className="col-span-2 text-[10px] text-gray-400 font-medium">People</div>
        <div className="col-span-2 text-[10px] text-gray-400 font-medium">Filter</div>
        <div className="col-span-2 text-[10px] text-gray-400 font-medium">Status</div>
      </div>

      {/* Rows - scrollable */}
      <div className="flex-1 overflow-y-auto space-y-1 pr-1 -mr-1">
        {PROJECTS.map((project) => (
          <div
            key={project.id}
            className="grid grid-cols-12 gap-2 items-center px-2 py-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {/* Color indicator */}
            <div className="col-span-1 flex items-center">
              <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ backgroundColor: project.color + '20' }}>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: project.color }} />
              </div>
            </div>

            {/* Name */}
            <div className="col-span-3">
              <span className="text-xs text-gray-700">{project.name}</span>
            </div>

            {/* Date */}
            <div className="col-span-2">
              <span className="text-[10px] text-gray-500">{project.date}</span>
            </div>

            {/* Members */}
            <div className="col-span-2 flex -space-x-1">
              {project.members.slice(0, 3).map((m, i) => (
                <div
                  key={i}
                  className="w-5 h-5 rounded-full border-2 border-white text-[8px] font-medium flex items-center justify-center text-white"
                  style={{ backgroundColor: ['#7C3AED', '#F97316', '#3B82F6', '#22C55E'][i % 4] }}
                >
                  {m}
                </div>
              ))}
              {project.members.length > 3 && (
                <div className="w-5 h-5 rounded-full border-2 border-white bg-gray-200 text-[8px] font-medium flex items-center justify-center text-gray-600">
                  +{project.members.length - 3}
                </div>
              )}
            </div>

            {/* Filter icon */}
            <div className="col-span-2">
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </div>

            {/* Status badge */}
            <div className="col-span-2">
              <span className={`inline-block px-2 py-0.5 text-[10px] font-medium rounded-full ${statusColors[project.status]}`}>
                {project.statusLabel}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
