import { io, Socket } from 'socket.io-client';
import { SOCKET_EVENTS } from '@approcha/shared';

const socket: Socket = io('/', {
  transports: ['websocket', 'polling'],
  autoConnect: true,
});

export { socket, SOCKET_EVENTS };
