import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function initChatSocket(serverUrl: string, accessToken: string) {
  if (socket) return socket;
  socket = io(serverUrl, {
    auth: { token: accessToken },
    transports: ['websocket'],
  });
  // Debug listeners to help diagnose connection issues during development
  socket.on('connect', () => {
    // eslint-disable-next-line no-console
    console.debug('[chat] connected', { id: socket?.id });
  });
  socket.on('disconnect', (reason: any) => {
    // eslint-disable-next-line no-console
    console.debug('[chat] disconnected', reason);
  });
  socket.on('connect_error', (err: any) => {
    // eslint-disable-next-line no-console
    console.error('[chat] connect_error', err);
  });
  socket.on('reconnect_attempt', (attempt: number) => {
    // eslint-disable-next-line no-console
    console.debug('[chat] reconnect_attempt', attempt);
  });
  socket.on('reconnect_error', (err: any) => {
    // eslint-disable-next-line no-console
    console.error('[chat] reconnect_error', err);
  });
  return socket;
}

export function joinConversation(conversationId: string) {
  socket?.emit('join_conversation', conversationId);
}

export function sendMessageSocket(payload: { conversation_id: string; content: string }) {
  if (!socket) {
    // eslint-disable-next-line no-console
    console.error('[chat] sendMessage failed: socket not initialized', payload);
    return false;
  }
  socket.emit('send_message', payload);
  return true;
}

export function onNewMessage(cb: (msg: any) => void) {
  socket?.off('new_message');
  socket?.on('new_message', cb);
}

export function onNotification(cb: (payload: any) => void) {
  socket?.off('new_message_notification');
  socket?.on('new_message_notification', cb);
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
