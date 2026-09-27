import { Bar, Line, Doughnut } from 'react-chartjs-2';

const CHART_COMPONENTS = { bar: Bar, line: Line, doughnut: Doughnut };

const BRAND_COLORS = ['#EFA83B', '#2E9E82', '#4A5490', '#9AA1C4', '#C9821E'];

/**
 * Wraps a Chart.js component in the platform's card styling and applies
 * brand colors so every dashboard chart looks consistent without each
 * page re-declaring dataset colors.
 */
export default function ChartCard({ title, type = 'bar', data, height = 260 }) {
  const ChartComponent = CHART_COMPONENTS[type] || Bar;

  const styledData = {
    ...data,
    datasets: data.datasets.map((ds, i) => ({
      ...ds,
      backgroundColor: type === 'doughnut' ? BRAND_COLORS : `${BRAND_COLORS[i % BRAND_COLORS.length]}CC`,
      borderColor: BRAND_COLORS[i % BRAND_COLORS.length],
      borderWidth: type === 'line' ? 2 : 1,
      tension: 0.3,
    })),
  };

  return (
    <div className="rounded-card border border-ink-100 bg-paper p-5 shadow-card">
      <h3 className="mb-4 font-display text-sm font-semibold text-ink-700">{title}</h3>
      <div style={{ height }}>
        <ChartComponent
          data={styledData}
          options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: type !== 'bar' } } }}
        />
      </div>
    </div>
  );
}