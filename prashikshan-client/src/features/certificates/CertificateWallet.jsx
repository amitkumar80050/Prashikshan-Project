import { useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  FolderKanban,
  GraduationCap,
  Search,
  Filter,
  Plus,
  LayoutGrid,
  List as ListIcon,
  ShieldCheck,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import {
  useGetMyWalletQuery,
  useGetIssuedCertificatesQuery,
  useGetCertificateStatsQuery,
} from './certificateApi';
import CertificateCard from './components/CertificateCard';
import IssueCertificateModal from './components/IssueCertificateModal';

export default function CertificateWallet() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('wallet'); // 'wallet' | 'issued'
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);

  const isIssuerRole = [
    'trainer',
    'mentor',
    'company_hr',
    'recruiter',
    'college_admin',
    'super_admin',
  ].includes(user?.role);

  // Queries
  const { data: walletCerts = [], isLoading: isLoadingWallet } = useGetMyWalletQuery({
    type: selectedType,
    search: searchQuery,
  });

  const { data: issuedCerts = [], isLoading: isLoadingIssued } = useGetIssuedCertificatesQuery(
    {
      type: selectedType,
      search: searchQuery,
    },
    { skip: !isIssuerRole || activeTab !== 'issued' }
  );

  const { data: stats } = useGetCertificateStatsQuery();

  const certificates = activeTab === 'wallet' ? walletCerts : issuedCerts;
  const isLoading = activeTab === 'wallet' ? isLoadingWallet : isLoadingIssued;

  const certificateTypes = [
    { id: 'all', label: 'All Credentials', icon: Award },
    { id: 'course_completion', label: 'Courses', icon: BookOpen },
    { id: 'internship_completion', label: 'Internships', icon: Briefcase },
    { id: 'project_completion', label: 'Projects', icon: FolderKanban },
    { id: 'training_completion', label: 'Training', icon: GraduationCap },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/20">
              <Award size={24} />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
                Certificate Wallet
              </h1>
              <p className="text-sm text-ink-500">
                Verifiable credentials anchored with SHA-256 tamper-proof cryptographic proofs.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/verify-certificate"
            className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-sm font-semibold text-ink-700 shadow-sm hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-200 dark:hover:bg-ink-800"
          >
            <ShieldCheck size={16} className="text-emerald-600 dark:text-emerald-400" />
            <span>Public Verification Portal</span>
          </Link>

          {isIssuerRole && (
            <button
              type="button"
              onClick={() => setIsIssueModalOpen(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus size={16} />
              <span>Issue Certificate</span>
            </button>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between text-ink-500">
            <span className="text-xs font-medium">Total Credentials</span>
            <Award size={18} className="text-amber-600 dark:text-amber-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-ink-900 dark:text-white">
            {stats?.total ?? walletCerts.length}
          </p>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
            100% Cryptographically Verified
          </span>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between text-ink-500">
            <span className="text-xs font-medium">Courses</span>
            <BookOpen size={18} className="text-blue-600 dark:text-blue-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-ink-900 dark:text-white">
            {stats?.courseCount ?? 0}
          </p>
          <span className="text-[11px] text-ink-400">Learning milestones</span>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between text-ink-500">
            <span className="text-xs font-medium">Internships</span>
            <Briefcase size={18} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-ink-900 dark:text-white">
            {stats?.internshipCount ?? 0}
          </p>
          <span className="text-[11px] text-ink-400">Industry experience</span>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between text-ink-500">
            <span className="text-xs font-medium">Projects</span>
            <FolderKanban size={18} className="text-purple-600 dark:text-purple-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-ink-900 dark:text-white">
            {stats?.projectCount ?? 0}
          </p>
          <span className="text-[11px] text-ink-400">Capstone technical builds</span>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-ink-500">
            <span className="text-xs font-medium">Training</span>
            <GraduationCap size={18} className="text-orange-600 dark:text-orange-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-ink-900 dark:text-white">
            {stats?.trainingCount ?? 0}
          </p>
          <span className="text-[11px] text-ink-400">Skill bootcamps</span>
        </div>
      </div>

      {/* Role Navigation Tabs if Issuer */}
      {isIssuerRole && (
        <div className="flex border-b border-ink-200 dark:border-ink-800">
          <button
            type="button"
            onClick={() => setActiveTab('wallet')}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'wallet'
                ? 'border-amber-600 text-amber-700 dark:border-amber-400 dark:text-amber-400'
                : 'border-transparent text-ink-500 hover:text-ink-800 dark:hover:text-ink-200'
            }`}
          >
            My Received Wallet ({walletCerts.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('issued')}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              activeTab === 'issued'
                ? 'border-amber-600 text-amber-700 dark:border-amber-400 dark:text-amber-400'
                : 'border-transparent text-ink-500 hover:text-ink-800 dark:hover:text-ink-200'
            }`}
          >
            Certificates Issued by Me
          </button>
        </div>
      )}

      {/* Search and Filters Strip */}
      <div className="flex flex-col gap-4 rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative min-w-0 flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder="Search certificate title, issuer, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input w-full pl-9 text-xs"
          />
        </div>

        {/* Type Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {certificateTypes.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedType(id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                selectedType === id
                  ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900 shadow-sm'
                  : 'bg-ink-50 text-ink-600 hover:bg-ink-100 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700'
              }`}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* View Mode Toggle */}
        <div className="hidden items-center gap-1 border-l border-ink-100 pl-3 md:flex dark:border-ink-800">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`rounded-lg p-1.5 ${
              viewMode === 'grid'
                ? 'bg-ink-100 text-ink-900 dark:bg-ink-800 dark:text-white'
                : 'text-ink-400 hover:text-ink-600'
            }`}
            title="Grid View"
          >
            <LayoutGrid size={16} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`rounded-lg p-1.5 ${
              viewMode === 'list'
                ? 'bg-ink-100 text-ink-900 dark:bg-ink-800 dark:text-white'
                : 'text-ink-400 hover:text-ink-600'
            }`}
            title="List View"
          >
            <ListIcon size={16} />
          </button>
        </div>
      </div>

      {/* Certificate Listing / State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-ink-100 bg-white py-16 dark:border-ink-800 dark:bg-ink-900">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent" />
          <p className="mt-3 text-sm text-ink-500">Loading verifiable certificates…</p>
        </div>
      ) : certificates.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-ink-200 bg-white px-6 py-16 text-center dark:border-ink-800 dark:bg-ink-900">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
            <Award size={32} />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold text-ink-900 dark:text-white">
            {searchQuery || selectedType !== 'all'
              ? 'No certificates matched your criteria'
              : 'No certificates in your wallet yet'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-ink-500">
            {searchQuery || selectedType !== 'all'
              ? 'Try adjusting your search query or switching certificate categories.'
              : 'Complete learning courses, live projects, internships, or training to earn verifiable credentials.'}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/learning/catalog" className="btn-primary">
              Explore Learning Catalog
            </Link>
            <Link to="/internships" className="btn-secondary">
              Find Internships
            </Link>
          </div>
        </div>
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3'
              : 'space-y-4'
          }
        >
          {certificates.map((cert) => (
            <CertificateCard key={cert._id} certificate={cert} />
          ))}
        </div>
      )}

      {/* Issue Certificate Modal */}
      {isIssueModalOpen && (
        <IssueCertificateModal
          isOpen={isIssueModalOpen}
          onClose={() => setIsIssueModalOpen(false)}
        />
      )}
    </div>
  );
}