import authReducer, { setCredentials, logout } from './authSlice';

describe('authSlice', () => {
  it('returns the initial state', () => {
    const state = authReducer(undefined, { type: 'unknown' });
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('sets credentials on setCredentials', () => {
    const state = authReducer(undefined, setCredentials({
      user: { id: '1', name: 'Test', role: 'student' },
      accessToken: 'token123',
    }));
    expect(state.user.name).toBe('Test');
    expect(state.isAuthenticated).toBe(true);
    expect(localStorage.getItem('accessToken')).toBe('token123');
  });

  it('normalizes wrapped auth payloads from the API response envelope', () => {
    const state = authReducer(undefined, setCredentials({
      data: {
        accessToken: 'wrapped-token',
        refreshToken: 'refresh-token',
        user: { id: '2', name: 'Wrapped User', role: 'student' },
      },
    }));

    expect(state.user.name).toBe('Wrapped User');
    expect(state.accessToken).toBe('wrapped-token');
    expect(state.isAuthenticated).toBe(true);
    expect(localStorage.getItem('accessToken')).toBe('wrapped-token');
    expect(localStorage.getItem('refreshToken')).toBe('refresh-token');
  });

  it('clears state on logout', () => {
    let state = authReducer(undefined, setCredentials({
      user: { id: '1', name: 'Test', role: 'student' },
      accessToken: 'token123',
    }));
    state = authReducer(state, logout());
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(localStorage.getItem('accessToken')).toBeNull();
  });
});