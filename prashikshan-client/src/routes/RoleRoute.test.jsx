import { screen } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWithProviders } from '../tests/test-utils';
import RoleRoute from './RoleRoute';

function Protected() {
  return <div>Secret content</div>;
}

describe('RoleRoute', () => {
  it('redirects to /unauthorized when user role is not allowed', () => {
    renderWithProviders(
      <Routes>
        <Route element={<RoleRoute allowed={['mentor']} />}>
          <Route path="/" element={<Protected />} />
        </Route>
        <Route path="/unauthorized" element={<div>Unauthorized page</div>} />
      </Routes>,
      { preloadedState: { auth: { user: { role: 'student' }, isAuthenticated: true } } }
    );

    expect(screen.getByText('Unauthorized page')).toBeInTheDocument();
  });

  it('renders the protected route when role matches', () => {
    renderWithProviders(
      <Routes>
        <Route element={<RoleRoute allowed={['student']} />}>
          <Route path="/" element={<Protected />} />
        </Route>
      </Routes>,
      { preloadedState: { auth: { user: { role: 'student' }, isAuthenticated: true } } }
    );

    expect(screen.getByText('Secret content')).toBeInTheDocument();
  });
});