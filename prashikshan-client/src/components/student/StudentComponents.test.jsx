import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SkillPicker from './SkillPicker';
import ProgressCard from './ProgressCard';
import ApplicationTable from './ApplicationTable';
import Timeline from './Timeline';
import QuickActionCard from './QuickActionCard';
import ProfileForm from './ProfileForm';

describe('Student Module Reusable Components', () => {
  it('SkillPicker adds new skills and blocks case-insensitive duplicates', () => {
    const onAdd = vi.fn();
    render(
      <SkillPicker
        selectedSkills={[{ _id: '1', name: 'React', level: 'advanced' }]}
        onAdd={onAdd}
      />
    );

    const input = screen.getByPlaceholderText(/Search skills/i);
    fireEvent.change(input, { target: { value: 'react' } });
    fireEvent.click(screen.getByRole('button', { name: /Add/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/already in your skill inventory/i);
    expect(onAdd).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'TypeScript' } });
    fireEvent.click(screen.getByRole('button', { name: /Add/i }));
    expect(onAdd).toHaveBeenCalledWith({
      name: 'TypeScript',
      level: 'intermediate',
      yearsOfExperience: 0,
    });
  });

  it('ProgressCard renders percentage and action link', () => {
    render(
      <MemoryRouter>
        <ProgressCard
          title="React Mastery"
          current={3}
          total={4}
          subtitle="Module progress"
          actionLink="/learning"
          actionLabel="Resume"
        />
      </MemoryRouter>
    );

    expect(screen.getByText('React Mastery')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Resume/i })).toHaveAttribute('href', '/learning');
  });

  it('ApplicationTable filters by search and invokes onSelectRow', () => {
    const onSelectRow = vi.fn();
    const apps = [
      {
        _id: 'a1',
        status: 'shortlisted',
        createdAt: '2026-10-10T00:00:00Z',
        internship: { title: 'Frontend Intern', company: { name: 'Acme' } },
      },
      {
        _id: 'a2',
        status: 'applied',
        createdAt: '2026-10-12T00:00:00Z',
        internship: { title: 'Backend Intern', company: { name: 'BetaCorp' } },
      },
    ];

    render(
      <ApplicationTable
        applications={apps}
        statusFilter="all"
        onSelectRow={onSelectRow}
      />
    );

    expect(screen.getByText('Frontend Intern')).toBeInTheDocument();
    expect(screen.getByText('Backend Intern')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Search role or company/i), {
      target: { value: 'Acme' },
    });
    expect(screen.getByText('Frontend Intern')).toBeInTheDocument();
    expect(screen.queryByText('Backend Intern')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Frontend Intern'));
    expect(onSelectRow).toHaveBeenCalledWith(apps[0]);
  });

  it('Timeline renders items and empty fallback', () => {
    const { rerender } = render(<Timeline items={[]} emptyMessage="Nothing scheduled" />);
    expect(screen.getByText('Nothing scheduled')).toBeInTheDocument();

    rerender(
      <Timeline
        items={[
          {
            id: 't1',
            title: 'Mentor Sync',
            subtitle: 'Dr. Rao',
            date: 'Dec 10',
            status: 'active',
          },
        ]}
      />
    );
    expect(screen.getByText('Mentor Sync')).toBeInTheDocument();
    expect(screen.getByText('Dr. Rao')).toBeInTheDocument();
  });

  it('QuickActionCard links to targetRoute with statusText', () => {
    render(
      <MemoryRouter>
        <QuickActionCard
          label="Skill Inventory"
          description="Manage your skills"
          targetRoute="/student/skills"
          statusText="5 skills"
        />
      </MemoryRouter>
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/student/skills');
    expect(screen.getByText('5 skills')).toBeInTheDocument();
  });

  it('ProfileForm validates required fields before calling onSubmit', async () => {
    const onSubmit = vi.fn();
    render(
      <ProfileForm
        initialValues={{ department: '' }}
        schema={[
          {
            name: 'department',
            label: 'Department',
            required: true,
            rules: { required: 'Department is required' },
          },
        ]}
        onSubmit={onSubmit}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Save changes/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Department is required');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
