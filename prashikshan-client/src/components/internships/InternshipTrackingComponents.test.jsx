import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import InternshipCard from './InternshipCard';
import FilterBar from './FilterBar';
import StatusTimeline from './StatusTimeline';
import AttendanceGrid from '../tracking/AttendanceGrid';
import DiaryEditor from '../tracking/DiaryEditor';
import EvaluationCard from '../tracking/EvaluationCard';

describe('Modules 13 & 14 Reusable Components', () => {
  it('InternshipCard renders title, stipend, bookmark toggle, and AI fit score', () => {
    const onToggleSave = vi.fn();
    const onCheckFit = vi.fn();
    render(
      <MemoryRouter>
        <InternshipCard
          internship={{
            _id: 'i1',
            title: 'React Intern',
            company: { name: 'TechCorp' },
            workMode: 'remote',
            location: 'Bengaluru',
            stipend: { amount: 25000 },
            skillsRequired: ['React', 'TypeScript'],
          }}
          isSaved={false}
          onToggleSave={onToggleSave}
          onCheckFit={onCheckFit}
          fitResult={{ matchScore: 88, tips: ['Highlight React projects'] }}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('React Intern')).toBeInTheDocument();
    expect(screen.getByText('AI Fit Score')).toBeInTheDocument();
    expect(screen.getByText('88%')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Save internship'));
    expect(onToggleSave).toHaveBeenCalledWith('i1');

    fireEvent.click(screen.getByText('Check AI Fit'));
    expect(onCheckFit).toHaveBeenCalledWith('i1');
  });

  it('FilterBar updates filters and clears active filters', () => {
    const onChange = vi.fn();
    const onReset = vi.fn();
    render(
      <FilterBar
        filters={{ search: 'React', workMode: 'remote', location: '', minStipend: '', eligibleOnly: true }}
        onChange={onChange}
        onReset={onReset}
      />
    );

    fireEvent.change(screen.getByLabelText('Work Mode'), { target: { value: 'hybrid' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ workMode: 'hybrid' }));

    fireEvent.click(screen.getByText(/Clear filters/i));
    expect(onReset).toHaveBeenCalled();
  });

  it('StatusTimeline renders all lifecycle stages', () => {
    render(<StatusTimeline currentStatus="interviewing" />);
    expect(screen.getByText('Applied')).toBeInTheDocument();
    expect(screen.getByText('Interview')).toBeInTheDocument();
    expect(screen.getByText('Completed & Certified')).toBeInTheDocument();
  });

  it('AttendanceGrid calculates and displays attendance summary', () => {
    render(
      <AttendanceGrid
        records={[
          { _id: '1', date: '2026-12-01', status: 'present' },
          { _id: '2', date: '2026-12-02', status: 'absent' },
        ]}
        summary={{ attendanceRate: 50, presentDays: 1, absentDays: 1, totalDays: 2 }}
      />
    );
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByText('present')).toBeInTheDocument();
  });

  it('DiaryEditor submits daily log payload', () => {
    const onSubmit = vi.fn();
    render(<DiaryEditor onSubmit={onSubmit} />);

    fireEvent.change(screen.getByPlaceholderText(/What did you build/i), {
      target: { value: 'Implemented attendance grid' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Submit Daily Log/i }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ tasksCompleted: 'Implemented attendance grid' })
    );
  });

  it('EvaluationCard shows completion certificate banner when completed', () => {
    render(
      <MemoryRouter>
        <EvaluationCard
          status="completed"
          mentorEvaluation={{ rating: 5, comments: 'Great work' }}
          companyFeedback={{ rating: 4, comments: 'Strong execution' }}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('Great work')).toBeInTheDocument();
    expect(screen.getByText('Strong execution')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View Certificate/i })).toHaveAttribute('href', '/certificates');
  });
});
