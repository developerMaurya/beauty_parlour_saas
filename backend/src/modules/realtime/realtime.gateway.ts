import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/realtime',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(RealtimeGateway.name);

  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    const tenantId = (client.handshake.query?.tenantId as string) || 'default';
    client.join(`tenant:${tenantId}`);
    this.logger.debug(`Socket connected: ${client.id} (tenant:${tenantId})`);
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Socket disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(@ConnectedSocket() client: Socket, @MessageBody() room: string) {
    if (room) client.join(room);
    return { joined: room };
  }

  emitQueueUpdate(tenantId: string, payload: unknown) {
    this.server?.to(`tenant:${tenantId}`).emit('parlour.queue.updated', payload);
  }

  emitHomeTrackingUpdate(tenantId: string, appointmentId: string, payload: unknown) {
    this.server?.to(`tenant:${tenantId}`).emit(`homeservice.location.${appointmentId}`, payload);
  }

  emitNotification(tenantId: string, payload: unknown) {
    this.server?.to(`tenant:${tenantId}`).emit('notification.new', payload);
  }
}

