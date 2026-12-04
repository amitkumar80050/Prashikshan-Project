import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TemplatePicker from './TemplatePicker';
import ResumePreview from './ResumePreview';
import VersionHistory from './VersionHistory';
import SectionEditor from './SectionEditor';

describe('Module 9 Resume Reusable Components', () => {
  it('TemplatePicker renders templates and invokes onChange', () => {
    const onChange = vi.fn();
    render(<TemplatePicker value="modern" onChange={onChange} />);

    expect(screen.getByText('Modern Dual-Accent')).toBeInTheDocument();
    expect(screen.getByText('Executive Classic')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Technical & Engineering'));
    expect(onChange).toHaveBeenCalledWith('technical');
  });

  it('ResumePreview renders personal info, skills, and visible sections', () => {
    render(
      <ResumePreview
        templateId="modern"
        sections={{
          personalInfo: {
            fullName: 'Amit Yadav',
            email: 'amit@example.com',
            headline: 'Full Stack Developer',
            summary: 'Building scalable web apps.',
          },
          skills: { items: ['React', 'Node.js'] },
          education: [
            { institution: 'NITK', degree: 'B.Tech', years: '2022-2026', visible: true },
            { institution: 'Hidden School', degree: 'XII', years: '2020', visible: false },
          ],
        }}
      />
    );

    expect(screen.getByText('Amit Yadav')).toBeInTheDocument();
    expect(screen.getByText('Full Stack Developer')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('NITK')).toBeInTheDocument();
    expect(screen.queryByText('Hidden School')).not.toBeInTheDocument();
  });

  it('VersionHistory lists snapshots and triggers restore', () => {
    const onRestore = vi.fn();
    render(
      <VersionHistory
        isOpen
        onClose={vi.fn()}
        versions={[
          { _id: 'v1', versionNumber: 1, label: 'Initial Draft', createdAt: '2026-12-01T10:00:00Z' },
        ]}
        onCreateSnapshot={vi.fn()}
        onRestore={onRestore}
      />
    );

    expect(screen.getByText(/Initial Draft/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Restore/i }));
    expect(onRestore).toHaveBeenCalledWith('v1');
  });

  it('SectionEditor updates personalInfo fields', () => {
    const onChange = vi.fn();
    render(
      <SectionEditor
        sections={{ personalInfo: { fullName: 'Amit' } }}
        onChange={onChange}
      />
    );

    const input = screen.getByPlaceholderText('Full Name');
    fireEvent.change(input, { target: { value: 'Amit Kumar' } });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        personalInfo: expect.objectContaining({ fullName: 'Amit Kumar' }),
      })
    );
  });
});
