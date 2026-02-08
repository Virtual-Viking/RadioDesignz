'use client';

import CalendarStrip from '@/components/dashboard/CalendarStrip';
import MyTasks from '@/components/dashboard/MyTasks';
import ProjectsOverview from '@/components/dashboard/ProjectsOverview';
import FloorPlans from '@/components/dashboard/FloorPlans';
import ExpensesOverview from '@/components/dashboard/ExpensesOverview';
import ProjectsTable from '@/components/dashboard/ProjectsTable';

export default function DashboardPage() {
  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Calendar strip */}
      <CalendarStrip />

      {/* Top row: My Tasks + Projects Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 min-h-[360px]">
          <MyTasks />
        </div>
        <div className="min-h-[360px]">
          <ProjectsOverview />
        </div>
      </div>

      {/* Middle row: Floor Plans + Expenses Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 min-h-[300px]">
          <FloorPlans />
        </div>
        <div className="min-h-[300px]">
          <ExpensesOverview />
        </div>
      </div>

      {/* Bottom: Projects Table */}
      <div className="min-h-[320px]">
        <ProjectsTable />
      </div>
    </div>
  );
}
