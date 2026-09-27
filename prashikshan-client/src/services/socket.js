import { io } from 'socket.io-client';

let socket = null;

/**
 * Single shared Socket.io connection for the whole app, authenticated
 * with the same access token used for REST calls. Call getSocket()
 * anywhere a component needs it — it lazily connects once and reuses
 * the same connection across the session.
 */
export function getSocket() {
  if (socket) return socket;

  const token = localStorage.getItem('accessToken');
  socket = io('/', {
    path: '/socket.io',
    auth: { token },
    autoConnect: true,
    transports: ['websocket', 'polling'],
  });

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}