import { render, screen, fireEvent } from '@testing-library/react';
import MemberList from './MemberList';

describe('MemberList Component', () => {
  const sampleMembers = [
    {
      user: { _id: 'u1', firstName: 'Asha', lastName: 'Verma', email: 'asha@prashikshan.dev' },
      role: 'leader',
      joinedAt: new Date().toISOString(),
    },
    {
      user: { _id: 'u2', firstName: 'Ramesh', lastName: 'Iyer', email: 'ramesh@prashikshan.dev' },
      role: 'member',
      joinedAt: new Date().toISOString(),
    },
  ];

  it('renders list of members and filters by search', () => {
    render(
      <MemberList
        members={sampleMembers}
        leaderId="u1"
        currentUserId="u1"
        userRole="leader"
        isLeader={true}
      />
    );

    expect(screen.getByText('Team Members')).toBeInTheDocument();
    expect(screen.getByText('Asha Verma')).toBeInTheDocument();
    expect(screen.getByText('Ramesh Iyer')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/search team members/i);
    fireEvent.change(searchInput, { target: { value: 'Asha' } });

    expect(screen.getByText('Asha Verma')).toBeInTheDocument();
    expect(screen.queryByText('Ramesh Iyer')).not.toBeInTheDocument();
  });
});
