import { render, screen } from '@testing-library/react';
import RoleBadge from './RoleBadge';

describe('RoleBadge Component', () => {
  it('renders leader badge correctly', () => {
    render(<RoleBadge role="leader" />);
    expect(screen.getByText('Team Leader')).toBeInTheDocument();
  });

  it('renders mentor badge correctly', () => {
    render(<RoleBadge role="mentor" />);
    expect(screen.getByText('Project Mentor')).toBeInTheDocument();
  });

  it('renders member badge by default', () => {
    render(<RoleBadge />);
    expect(screen.getByText('Member')).toBeInTheDocument();
  });

  it('renders viewer badge correctly', () => {
    render(<RoleBadge role="viewer" />);
    expect(screen.getByText('Viewer')).toBeInTheDocument();
  });
});
