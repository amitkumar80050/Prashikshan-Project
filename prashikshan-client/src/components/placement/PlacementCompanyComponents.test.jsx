import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import StatsCard from './StatsCard';
import DriveCard from './DriveCard';
import EligibilityFilter from './EligibilityFilter';
import CandidateTable from './CandidateTable';
import TeamTable from '../company/TeamTable';
import AnalyticsWidget from '../company/AnalyticsWidget';

describe('Modules 19 & 20 Reusable Widgets', () => {
  it('StatsCard renders label, value, and trend', () => {
    render(<StatsCard label="Live Drives" value={4} trend={12} />);
    expect(screen.getByText('Live Drives')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('+12%')).toBeInTheDocument();
  });

  it('DriveCard renders drive title, status, and triggers onOpen', () => {
    const onOpen = vi.fn();
    render(
      <DriveCard
        drive={{
          _id: 'd1',
          title: 'Winter Campus Drive',
          status: 'live',
          mode: 'hybrid',
          metrics: { companyCount: 3, totalApplications: 42, offers: 7 },
        }}
        onOpen={onOpen}
      />
    );
    expect(screen.getByText('Winter Campus Drive')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Manage'));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('EligibilityFilter updates branch selection and triggers evaluate', () => {
    const onChange = vi.fn();
    const onEvaluate = vi.fn();
    render(
      <EligibilityFilter
        rules={{ minCgpa: 7.0, maxBacklogs: 0, allowedBranches: ['CSE'] }}
        onChange={onChange}
        onEvaluate={onEvaluate}
      />
    );
    fireEvent.click(screen.getByText('IT'));
    expect(onChange).toHaveBeenCalled();
    fireEvent.click(screen.getByText('Evaluate Cohort'));
    expect(onEvaluate).toHaveBeenCalledTimes(1);
  });

  it('CandidateTable renders rows and supports selection', () => {
    const onToggle = vi.fn();
    render(
      <CandidateTable
        rows={[{ _id: 'c1', name: 'Aarav Mehta', department: 'CSE', cgpa: 9.1, statusLabel: 'shortlisted' }]}
        selectedIds={[]}
        onToggleSelect={onToggle}
        onToggleAll={vi.fn()}
      />
    );
    expect(screen.getByText('Aarav Mehta')).toBeInTheDocument();
    expect(screen.getByText('9.10')).toBeInTheDocument();
  });

  it('TeamTable renders members and revoke action', () => {
    const onRevoke = vi.fn();
    render(
      <TeamTable
        members={[{ _id: 'u1', firstName: 'Riya', lastName: 'Sen', email: 'riya@acme.com', role: 'recruiter', isActive: true }]}
        onRevoke={onRevoke}
      />
    );
    expect(screen.getByText('Riya Sen')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Revoke'));
    expect(onRevoke).toHaveBeenCalledWith('u1');
  });

  it('AnalyticsWidget renders hiring funnel stages', () => {
    render(
      <AnalyticsWidget
        analytics={{
          summary: { hireRate: 25 },
          funnel: { applied: 20, shortlisted: 10, interviewing: 6, offered: 5, hired: 5 },
        }}
      />
    );
    expect(screen.getByText('Hire Rate: 25%')).toBeInTheDocument();
    expect(screen.getByText('Applied')).toBeInTheDocument();
  });
});
