import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import GoogleAuthModal from './GoogleAuthModal';

describe('GoogleAuthModal', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the Google Choose an account interface when open', () => {
    render(
      <GoogleAuthModal
        isOpen
        mode="signin"
        onClose={vi.fn()}
        onSelectAccount={vi.fn()}
      />
    );

    expect(screen.getByText('Sign in with Google')).toBeInTheDocument();
    expect(screen.getByText('Choose an account')).toBeInTheDocument();
    expect(screen.getByText('Prashikshan')).toBeInTheDocument();
    expect(screen.getByText('priya.sharma.google@gmail.com')).toBeInTheDocument();
    expect(screen.getByText('Use another account')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Terms' })).toBeInTheDocument();
  });

  it('calls onSelectAccount when clicking an existing account', () => {
    const onSelectAccount = vi.fn();
    render(
      <GoogleAuthModal
        isOpen
        mode="signin"
        onClose={vi.fn()}
        onSelectAccount={onSelectAccount}
      />
    );

    fireEvent.click(screen.getByText('Priya Sharma'));
    expect(onSelectAccount).toHaveBeenCalledWith(
      'priya.sharma.google@gmail.com',
      'Priya Sharma'
    );
  });

  it('switches to custom account entry and submits valid email', () => {
    const onSelectAccount = vi.fn();
    render(
      <GoogleAuthModal
        isOpen
        mode="signup"
        onClose={vi.fn()}
        onSelectAccount={onSelectAccount}
      />
    );

    expect(screen.getByText('Sign up with Google')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Use another account'));

    expect(screen.getByText('Create account')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'amityadav80050@gmail.com' },
    });
    fireEvent.change(screen.getByLabelText('Full name (optional)'), {
      target: { value: 'Amit Yadav' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    expect(onSelectAccount).toHaveBeenCalledWith(
      'amityadav80050@gmail.com',
      'Amit Yadav'
    );
  });
});
