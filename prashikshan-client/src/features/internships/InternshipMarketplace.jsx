import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Briefcase, MapPin, Clock } from 'lucide-react';
import { useListInternshipsQuery } from './internshipsApi';

export default function InternshipMarketplace() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useListInternshipsQuery({ search, page: 1, limit: 20 });
  const internships = data?.data || [];

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Internship Marketplace</h1>

      <div className="mb-6 flex items-center gap-2 rounded-card border border-ink-100 bg-paper px-3 py-2 max-w-md">
        <Search size={16} className="text-ink-300" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or skill..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-ink-300"
        />
      </div>

      {isLoading ? (
        <p className="text-ink-500">Loading internships…</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {internships.map((internship) => (
            <Link
              key={internship._id}
              to={`/internships/${internship._id}`}
              className="rounded-card border border-ink-100 bg-paper p-5 shadow-card transition-colors hover:border-ink-300"
            >
              <div className="mb-2 flex items-center gap-2 text-amber-600">
                <Briefcase size={16} />
                <span className="text-xs font-medium uppercase tracking-wide">{internship.location?.mode}</span>
              </div>
              <h3 className="mb-1 font-display text-base font-semibold text-ink-900">{internship.title}</h3>
              <p className="mb-3 line-clamp-2 text-sm text-ink-500">{internship.description}</p>
              <div className="flex items-center gap-4 text-xs text-ink-300">
                <span className="flex items-center gap-1">
                  <MapPin size={12} /> {internship.location?.city || 'Remote'}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} /> {internship.duration?.value} {internship.duration?.unit}
                </span>
              </div>
            </Link>
          ))}
          {internships.length === 0 && <p className="text-ink-500">No internships found.</p>}
        </div>
      )}
    </div>
  );
}
