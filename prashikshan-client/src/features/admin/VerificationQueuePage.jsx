import {
  useGetPendingCollegesQuery,
  useVerifyCollegeMutation,
  useGetPendingCompaniesQuery,
  useVerifyCompanyMutation,
  useGetPendingMentorsQuery,
  useReviewMentorMutation,
  useGetPendingTrainersQuery,
  useVerifyTrainerMutation,
} from './adminApi';
import VerificationPanel from './components/VerificationPanel';
import AdminNav from './components/AdminNav';

export default function VerificationQueuePage() {
  const { data: colleges = [], isLoading: loadingColleges } = useGetPendingCollegesQuery();
  const { data: companies = [], isLoading: loadingCompanies } = useGetPendingCompaniesQuery();
  const { data: mentors = [], isLoading: loadingMentors } = useGetPendingMentorsQuery();
  const { data: trainers = [], isLoading: loadingTrainers } = useGetPendingTrainersQuery();

  const [verifyCollege] = useVerifyCollegeMutation();
  const [verifyCompany] = useVerifyCompanyMutation();
  const [reviewMentor] = useReviewMentorMutation();
  const [verifyTrainer] = useVerifyTrainerMutation();

  const isLoading = loadingColleges || loadingCompanies || loadingMentors || loadingTrainers;

  return (
    <div className="space-y-6">
      <AdminNav />

      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
          Verification & Approvals Queue
        </h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Inspect, authenticate and approve institutional colleges, employer companies, industry mentors, and technical trainers.
        </p>
      </div>

      <VerificationPanel
        colleges={colleges}
        companies={companies}
        mentors={mentors}
        trainers={trainers}
        onVerifyCollege={verifyCollege}
        onVerifyCompany={verifyCompany}
        onReviewMentor={reviewMentor}
        onVerifyTrainer={verifyTrainer}
        isLoading={isLoading}
      />
    </div>
  );
}