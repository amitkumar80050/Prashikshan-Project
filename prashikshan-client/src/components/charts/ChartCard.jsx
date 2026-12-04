import { useState, useMemo } from 'react';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import './ChartJsSetup';
import { BarChart3, LineChart, PieChart, Table as TableIcon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const CHART_COMPONENTS = { bar: Bar, line: Line, doughnut: Doughnut };

const BRAND_COLORS = [
  '#4F46E5', // Indigo
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#3B82F6', // Blue
];

export default function ChartCard({
  title,
  subtitle,
  type = 'bar',
  data,
  height = 260,
  source,
  allowTypeSwitch = false,
  className = '',
}) {
  const [activeType, setActiveType] = useState(type);
  const [showTableFallback, setShowTableFallback] = useState(false);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const ChartComponent = CHART_COMPONENTS[activeType] || Bar;

  const hasData =
    data &&
    data.labels &&
    data.labels.length > 0 &&
    data.datasets &&
    data.datasets.length > 0 &&
    data.datasets[0].data &&
    data.datasets[0].data.some((val) => Number(val) > 0);

  const styledData = useMemo(() => {
    if (!data || !data.datasets) return null;
    return {
      ...data,
      datasets: data.datasets.map((ds, i) => ({
        ...ds,
        backgroundColor:
          activeType === 'doughnut'
            ? BRAND_COLORS
            : activeType === 'line'
            ? isDark
              ? `${BRAND_COLORS[i % BRAND_COLORS.length]}33`
              : `${BRAND_COLORS[i % BRAND_COLORS.length]}22`
            : `${BRAND_COLORS[i % BRAND_COLORS.length]}CC`,
        borderColor: BRAND_COLORS[i % BRAND_COLORS.length],
        borderWidth: activeType === 'line' ? 2.5 : 1,
        pointBackgroundColor: BRAND_COLORS[i % BRAND_COLORS.length],
        pointRadius: activeType === 'line' ? 4 : 0,
        fill: activeType === 'line',
        tension: 0.35,
      })),
    };
  }, [data, activeType, isDark]);

  const chartOptions = useMemo(() => {
    const textColor = isDark ? '#CBD0E3' : '#424970';
    const gridColor = isDark ? '#2F3558' : '#E4E6F0';

    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: activeType === 'doughnut',
          position: 'bottom',
          labels: {
            color: textColor,
            boxWidth: 12,
            font: { size: 11 },
          },
        },
        tooltip: {
          backgroundColor: isDark ? '#1E2340' : '#141830',
          titleColor: '#FFFFFF',
          bodyColor: '#E4E6F0',
          borderColor: isDark ? '#424970' : '#2F3558',
          borderWidth: 1,
          padding: 10,
          cornerRadius: 8,
        },
      },
      scales:
        activeType === 'doughnut'
          ? undefined
          : {
              x: {
                ticks: { color: textColor, font: { size: 11 } },
                grid: { color: gridColor, drawBorder: false },
              },
              y: {
                ticks: { color: textColor, font: { size: 11 } },
                grid: { color: gridColor, drawBorder: false },
              },
            },
    };
  }, [activeType, isDark]);

  return (
    <div
      className={`rounded-xl border border-ink-200 bg-white p-5 shadow-card transition-all duration-200
        dark:border-ink-800 dark:bg-ink-900 ${className}`}
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-semibold text-sm text-ink-900 dark:text-white">{title}</h3>
          {subtitle && (
            <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {source && (
            <span
              title={`Source: ${source}`}
              className="hidden sm:inline-block rounded-md bg-ink-100 px-2 py-0.5 text-[10px] text-ink-500 dark:bg-ink-800 dark:text-ink-400"
            >
              {source}
            </span>
          )}

          {/* Toggle Accessible Data Table Fallback */}
          <button
            type="button"
            onClick={() => setShowTableFallback((prev) => !prev)}
            className={`p-1.5 rounded-lg border transition text-xs flex items-center gap-1 ${
              showTableFallback
                ? 'bg-primary-50 border-primary-300 text-primary-700 dark:bg-primary-950 dark:border-primary-700 dark:text-primary-300'
                : 'border-ink-200 text-ink-500 hover:text-ink-900 dark:border-ink-700 dark:text-ink-400 dark:hover:text-white'
            }`}
            title={showTableFallback ? 'View Chart View' : 'View Accessible Data Table'}
            aria-label={showTableFallback ? 'Switch to chart view' : 'Switch to accessible data table fallback'}
          >
            <TableIcon size={14} />
            <span className="hidden sm:inline">{showTableFallback ? 'Chart' : 'Table'}</span>
          </button>

          {allowTypeSwitch && !showTableFallback && (
            <div className="flex items-center rounded-lg border border-ink-200 bg-ink-50/70 p-0.5 dark:border-ink-700 dark:bg-ink-800/60">
              <button
                type="button"
                onClick={() => setActiveType('bar')}
                className={`p-1 rounded ${
                  activeType === 'bar'
                    ? 'bg-white shadow-xs text-primary-600 dark:bg-ink-700 dark:text-primary-300'
                    : 'text-ink-400 hover:text-ink-700 dark:hover:text-white'
                }`}
                title="Bar Chart"
                aria-label="Bar chart view"
              >
                <BarChart3 size={13} />
              </button>
              <button
                type="button"
                onClick={() => setActiveType('line')}
                className={`p-1 rounded ${
                  activeType === 'line'
                    ? 'bg-white shadow-xs text-primary-600 dark:bg-ink-700 dark:text-primary-300'
                    : 'text-ink-400 hover:text-ink-700 dark:hover:text-white'
                }`}
                title="Line Chart"
                aria-label="Line chart view"
              >
                <LineChart size={13} />
              </button>
              <button
                type="button"
                onClick={() => setActiveType('doughnut')}
                className={`p-1 rounded ${
                  activeType === 'doughnut'
                    ? 'bg-white shadow-xs text-primary-600 dark:bg-ink-700 dark:text-primary-300'
                    : 'text-ink-400 hover:text-ink-700 dark:hover:text-white'
                }`}
                title="Donut Chart"
                aria-label="Donut chart view"
              >
                <PieChart size={13} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Viewport: Chart Canvas or Accessible Data Table Fallback */}
      <div style={{ height }} className="relative flex items-center justify-center">
        {showTableFallback && hasData ? (
          <div className="h-full w-full overflow-auto rounded-lg border border-ink-100 dark:border-ink-800">
            <table className="w-full text-left text-xs" aria-label={`${title} Data Table Fallback`}>
              <thead className="bg-ink-50 text-ink-700 dark:bg-ink-800 dark:text-ink-200">
                <tr>
                  <th scope="col" className="p-2.5 font-semibold">Label</th>
                  {data.datasets.map((ds, i) => (
                    <th key={i} scope="col" className="p-2.5 font-semibold text-right">
                      {ds.label || `Dataset ${i + 1}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
                {data.labels.map((lbl, idx) => (
                  <tr key={idx} className="hover:bg-ink-50/50 dark:hover:bg-ink-800/40">
                    <td className="p-2.5 font-medium text-ink-900 dark:text-white">{lbl}</td>
                    {data.datasets.map((ds, i) => (
                      <td key={i} className="p-2.5 text-right font-mono text-ink-700 dark:text-ink-300">
                        {ds.data[idx] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : hasData && styledData ? (
          <ChartComponent data={styledData} options={chartOptions} />
        ) : (
          <div className="text-center text-xs text-ink-400 dark:text-ink-500">
            No aggregate activity found for selected date window.
          </div>
        )}
      </div>
    </div>
  );
}
