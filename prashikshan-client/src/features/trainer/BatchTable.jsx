import DataTable from '../../components/DataTable';

export default function BatchTable({ columns, rows, meta, onPageChange, isLoading }) {
  return (
    <DataTable
      columns={columns}
      rows={rows}
      meta={meta}
      onPageChange={onPageChange}
      isLoading={isLoading}
    />
  );
}
