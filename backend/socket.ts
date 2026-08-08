import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';

let io: SocketIOServer | null = null;

export const initSocketServer = (httpServer: HTTPServer) => {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      credentials: true
    },
    transports: ['websocket', 'polling']
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Client joins specified role-based rooms (e.g., 'Students', 'Teachers', 'Employees', 'All')
    socket.on('join_room', (roomName: string) => {
      socket.join(roomName);
      console.log(`👤 Client ${socket.id} joined channel: ${roomName}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const getSocketIO = (): SocketIOServer | null => {
  return io;
};

export const emitNotification = (room: string, event: string, payload: any) => {
  if (io) {
    console.log(`📡 WebSocket Broadcasting Event [${event}] to [${room}]`, payload);
    // Emit to specific target channel/room or globally
    if (room === 'All' || room === 'all') {
      io.emit(event, payload);
    } else {
      io.to(room).emit(event, payload);
    }
  } else {
    console.warn(`📡 Socket.io not initialized yet. Skipping real-time broadcast of event: ${event}`);
  }
};
