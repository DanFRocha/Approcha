import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { config } from '../config';
import { SOCKET_EVENTS } from '@approcha/shared';

export function createSocketServer(httpServer: HTTPServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: config.corsOrigin,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    socket.on(SOCKET_EVENTS.ROOM_JOIN, ({ accountId }: { accountId: string }) => {
      socket.join(`account:${accountId}`);
    });

    socket.on(SOCKET_EVENTS.ROOM_LEAVE, ({ accountId }: { accountId: string }) => {
      socket.leave(`account:${accountId}`);
    });
  });

  return io;
}
