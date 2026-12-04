import { useMemo, useState } from 'react';
import { Building2, Search } from 'lucide-react';

const sampleCompanies = [
  { _id: '1', name: 'TCS Digital', sector: 'IT Services', partnerships: 4, active: true },
  { _id: '2', name: 'Infosys', sector: 'Technology', partnerships: 6, active: true },
  { _id: '3', name: 'HCL', sector: 'Consulting', partnerships: 2, active: false },
  { _id: '4', name: 'Accenture', sector: 'Consulting', partnerships: 5, active: true },
];

export default function CompaniesPage() {
  const [search, setSearch] = useState('');
  const [companies] = useState(sampleCompanies);

  const filteredCompanies = useMemo(() => {
    return companies.filter((company) => {
      const match = `${company.name} ${company.sector}`.toLowerCase();
      return !search || match.includes(search.toLowerCase());
    });
  }, [companies, search]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-ink-400">Industry engagement</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink-900 dark:text-white">Companies</h1>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-200">
          <Building2 size={14} /> {filteredCompanies.length} partners
        </div>
      </div>

      <div className="rounded-card border border-ink-100 bg-white p-4 shadow-card dark:border-ink-800 dark:bg-ink-900">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search company or sector"
            className="w-full rounded-xl border border-ink-100 bg-ink-50 py-2.5 pl-10 pr-3 text-sm text-ink-900 outline-none transition focus:border-amber-400 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </label>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredCompanies.map((company) => (
          <div key={company._id} className="rounded-card border border-ink-100 bg-white p-4 shadow-card dark:border-ink-800 dark:bg-ink-900">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-base font-semibold text-ink-900 dark:text-white">{company.name}</p>
                <p className="text-xs text-ink-400">{company.sector}</p>
              </div>
              <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] ${company.active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200' : 'bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-300'}`}>
                {company.active ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-ink-100 pt-3 text-sm dark:border-ink-800">
              <span className="text-ink-400">Partnerships</span>
              <span className="font-medium text-ink-900 dark:text-white">{company.partnerships}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
