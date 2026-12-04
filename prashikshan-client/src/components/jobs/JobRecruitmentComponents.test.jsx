import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MatchScoreCard from './MatchScoreCard';
import EvidenceList from './EvidenceList';
import ComparisonTable from './ComparisonTable';
import KanbanBoard from './KanbanBoard';

describe('Modules 16 & 17 Recruitment & AI Matching Components', () => {
  it('MatchScoreCard renders calibrated score, matching/missing skills, and interview focus', () => {
    render(
      <MatchScoreCard
        explanation={{
          matchPercentage: 84,
          matchingSkills: ['React', 'Node.js'],
          missingSkills: ['Docker'],
          explanationSummary: 'Strong full-stack overlap.',
          interviewFocus: ['Assess foundational readiness in Docker'],
        }}
      />
    );

    expect(screen.getByText('84%')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Docker')).toBeInTheDocument();
    expect(screen.getByText('Strong full-stack overlap.')).toBeInTheDocument();
    expect(screen.getByText('Assess foundational readiness in Docker')).toBeInTheDocument();
  });

  it('EvidenceList renders education, experience, and verbatim evidence snippets', () => {
    render(
      <EvidenceList
        explanation={{
          educationRelevance: { score: 88, notes: 'B.Tech CS · CGPA 8.8' },
          experienceRelevance: { score: 80, highlights: ['Frontend Intern'] },
          evidenceSnippets: [
            { criterion: 'Project: AI Matcher', sourceQuote: 'Built React & Node pipeline' },
          ],
        }}
      />
    );

    expect(screen.getByText(/Education Relevance \(88%\)/)).toBeInTheDocument();
    expect(screen.getByText('Frontend Intern')).toBeInTheDocument();
    expect(screen.getByText('Project: AI Matcher')).toBeInTheDocument();
  });

  it('ComparisonTable renders candidate rows and triggers onSelectCandidate', () => {
    const onSelect = vi.fn();
    render(
      <ComparisonTable
        candidates={[
          {
            _id: 'app1',
            status: 'shortlisted',
            aiRankScore: 91,
            aiRankDetails: { matchedSkills: ['React'] },
            studentId: { cgpa: 8.9, user: { firstName: 'Ananya', lastName: 'Singh' } },
          },
        ]}
        onSelectCandidate={onSelect}
      />
    );

    expect(screen.getByText('Ananya Singh')).toBeInTheDocument();
    expect(screen.getByText('91%')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Inspect' }));
    expect(onSelect).toHaveBeenCalledWith('app1');
  });

  it('KanbanBoard renders columns and triggers stage advancement', () => {
    const onAdvance = vi.fn();
    render(
      <KanbanBoard
        applications={[
          {
            _id: 'app1',
            status: 'applied',
            aiRankScore: 85,
            studentId: { skills: [{ name: 'React' }], user: { firstName: 'Karan', lastName: 'Patel' } },
          },
        ]}
        nextStagesMap={{ applied: [['shortlisted', 'Shortlist']] }}
        onAdvanceStage={onAdvance}
      />
    );

    expect(screen.getByText('Karan Patel')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Shortlist/i }));
    expect(onAdvance).toHaveBeenCalledWith('app1', 'shortlisted');
  });
});
