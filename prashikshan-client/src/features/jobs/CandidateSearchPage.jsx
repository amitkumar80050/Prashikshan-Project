import { useState } from 'react';
import { Search } from 'lucide-react';
import { useSearchCandidatesQuery } from './jobApi';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';

export default function CandidateSearchPage() {
  const [filters, setFilters] = useState({ skills: '', minCgpa: '', department: '' });
  const { data, isLoading } = useSearchCandidatesQuery({
    ...(filters.skills && { skills: filters.skills }),
    ...(filters.minCgpa && { minCgpa: filters.minCgpa }),
    ...(filters.department && { department: filters.department }),
    page: 1,
    limit: 20,
  });

  const columns = [
    { key: 'rollNumber', label: 'Roll number' },
    { key: 'department', label: 'Department' },
    { key: 'cgpa', label: 'CGPA' },
    { key: 'skills', label: 'Skills', render: (row) => (row.skills || []).slice(0, 3).join(', ') },
    { key: 'placementStatus', label: 'Status', render: (row) => <StatusBadge status={row.placementStatus} /> },
  ];

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Candidate Search</h1>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <input
          value={filters.skills}
          onChange={(e) => setFilters((f) => ({ ...f, skills: e.target.value }))}
          placeholder="Skills (comma separated)"
          className="rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
        <input
          type="number"
          value={filters.minCgpa}
          onChange={(e) => setFilters((f) => ({ ...f, minCgpa: e.target.value }))}
          placeholder="Min CGPA"
          className="rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
        <input
          value={filters.department}
          onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value }))}
          placeholder="Department"
          className="rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
      </div>

      <DataTable columns={columns} rows={data?.items || []} meta={data?.meta} isLoading={isLoading} />
    </div>
  );
}