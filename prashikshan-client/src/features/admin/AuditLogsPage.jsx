import { useState } from 'react';
import { useGetAuditLogsQuery } from './adminApi';
import DataTable from '../../components/DataTable';

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetAuditLogsQuery({ page, limit: 20 });

  const columns = [
    { key: 'action', label: 'Action', render: (row) => <span className="font-mono text-xs">{row.action}</span> },
    { key: 'actorId', label: 'Actor', render: (row) => row.actorId?.name || row.actorId },
    { key: 'targetType', label: 'Target', render: (row) => (row.targetType ? `${row.targetType}` : '—') },
    { key: 'createdAt', label: 'When', render: (row) => new Date(row.createdAt).toLocaleString() },
  ];

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Audit Logs</h1>
      <DataTable columns={columns} rows={data?.items || []} meta={data?.meta} onPageChange={setPage} isLoading={isLoading} />
    </div>
  );
}