import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import InstitutionCard from './InstitutionCard';
import StudentTable from './StudentTable';
import DepartmentForm from './DepartmentForm';
import AnalyticsWidget from './AnalyticsWidget';
import ReportFilters from './ReportFilters';

describe('Module 18 College Reusable Components', () => {
  it('InstitutionCard renders verified college details and edit trigger', () => {
    const onEdit = vi.fn();
    render(
      <InstitutionCard
        college={{
          name: 'NIT Karnataka',
          code: 'NITK-01',
          isVerified: true,
          accreditation: 'NAAC A++',
          address: { city: 'Surathkal', state: 'Karnataka' },
        }}
        onEdit={onEdit}
      />
    );

    expect(screen.getByText('NIT Karnataka')).toBeInTheDocument();
    expect(screen.getByText('Verified Institution')).toBeInTheDocument();
    expect(screen.getByText('NITK-01')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Edit Profile/i }));
    expect(onEdit).toHaveBeenCalled();
  });

  it('StudentTable renders rows, supports selection, and triggers onSelectStudent', () => {
    const onSelect = vi.fn();
    const students = [
      {
        _id: 's1',
        department: 'CSE',
        cgpa: 9.1,
        placementStatus: 'placed',
        user: { firstName: 'Ananya', lastName: 'Singh', email: 'ananya@edu.in' },
      },
    ];
    render(<StudentTable students={students} onSelectStudent={onSelect} />);

    expect(screen.getByText('Ananya Singh')).toBeInTheDocument();
    expect(screen.getByText('CSE')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Inspect/i }));
    expect(onSelect).toHaveBeenCalledWith(students[0]);
  });

  it('DepartmentForm validates and submits normalized department payload', async () => {
    const onSubmit = vi.fn();
    render(<DepartmentForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByPlaceholderText('Computer Science & Engineering'), {
      target: { value: 'Computer Science' },
    });
    fireEvent.change(screen.getByPlaceholderText('CSE'), {
      target: { value: 'cse' },
    });
    fireEvent.change(screen.getByPlaceholderText('B.Tech CSE, M.Tech AI, MCA'), {
      target: { value: 'B.Tech CSE, M.Tech' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Department/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Computer Science',
        code: 'CSE',
        courses: ['B.Tech CSE', 'M.Tech'],
      })
    );
  });

  it('AnalyticsWidget renders department bars and ReportFilters triggers CSV/PDF actions', () => {
    const onCsv = vi.fn();
    const onPdf = vi.fn();
    render(
      <>
        <AnalyticsWidget title="By Dept" dataMap={{ CSE: 45, ECE: 30 }} />
        <ReportFilters departments={['CSE', 'ECE']} onExportCsv={onCsv} onPrintPdf={onPdf} />
      </>
    );

    expect(screen.getByText('By Dept')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Export CSV/i }));
    expect(onCsv).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Print \/ PDF/i }));
    expect(onPdf).toHaveBeenCalled();
  });
});
