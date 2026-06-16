import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Avatar } from '../components/ui/Avatar';
import { formatRelativeTime, cn } from '../lib/utils';
import { initChatSocket, joinConversation, sendMessageSocket, onNewMessage, disconnectSocket } from '../lib/chat';
import { fetchMessages, fetchConversations } from '../lib/chatApi';
import { supabase, CHAT_SERVER_URL } from '../lib/supabase';
import { Conversation, Message } from '../types';

export const Chat: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, conversations } = useStore();
  const [newMessage, setNewMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [conversationData, setConversationData] = useState<Conversation | null>(null);
  const [socketError, setSocketError] = useState<string | null>(null);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const conversationFromStore = conversations.find((c) => c.id === id);
  const conversation = conversationData ?? conversationFromStore;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Socket setup: init, join conversation, listen for new messages
  useEffect(() => {
    let mounted = true;
    const loadConversation = async () => {
      if (!user || !id) return;
      setLoadingMessages(true);

      let currentConversation = conversationFromStore;
      if (!currentConversation) {
        const data = await fetchConversations();
        if (mounted && data) {
          const found = data.find((conv: any) => conv.id === id);
          if (found) {
            const otherUser = found.participant_1?.id === user.id ? found.participant_2 : found.participant_1;
            currentConversation = {
              ...found,
              other_user: otherUser,
              participant_1: found.participant_1?.id ?? found.participant_1,
              participant_2: found.participant_2?.id ?? found.participant_2,
            } as Conversation;
          }
        }
      }

      if (mounted && currentConversation) {
        setConversationData(currentConversation);
      }

      const messages = await fetchMessages(id);
      if (mounted && Array.isArray(messages)) {
        setChatMessages(messages as Message[]);
      }
      if (mounted) {
        setLoadingMessages(false);
      }
    };

    loadConversation();
    return () => {
      mounted = false;
    };
  }, [id, user, conversationFromStore]);

  useEffect(() => {
    let mounted = true;
    async function setupSocket() {
      if (!id) return;
      const { data } = await supabase.auth.getSession();
      const token = (data as any)?.session?.access_token;
      if (!token) {
        setSocketError('Usuário não autenticado');
        return;
      }
      const serverUrl = CHAT_SERVER_URL || 'http://localhost:4000';
+      // eslint-disable-next-line no-console
+      console.debug('[chat] connecting to', serverUrl);
      const socket = initChatSocket(serverUrl, token);

      socket.on('connect', () => {
        setSocketError(null);
      });

      socket.on('connect_error', (error: any) => {
        setSocketError(error?.message ?? 'Erro ao conectar no chat');
      });
      socket.on('error', (error: any) => {
        setSocketError(typeof error === 'string' ? error : error?.message ?? 'Erro no chat');
      });

      onNewMessage((message: any) => {
        if (!mounted || !message || message.conversation_id !== id) return;
        setChatMessages((prev) => [...prev, message]);
      });

      joinConversation(id);
    }

    setupSocket();
    return () => {
      disconnectSocket();
      mounted = false;
    };
  }, [id]);

  if (!user || (!conversation && !loadingMessages)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#ECE5DD] dark:bg-gray-950">
        <div className="text-center">
          <p className="text-gray-500">Conversa não encontrada</p>
          <button
            onClick={() => navigate('/messages')}
            className="mt-3 text-[#25D366] text-sm font-medium"
          >
            Voltar para mensagens
          </button>
        </div>
      </div>
    );
  }

  const otherUser = conversation?.other_user;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    const ok = sendMessageSocket({ conversation_id: id!, content: newMessage.trim() });
    if (!ok) {
      setSocketError('Não conectado ao chat. Tente recarregar a página.');
      return;
    }
    setNewMessage('');
    inputRef.current?.focus();
  };

  const showSocketError = socketError ? (
    <div className="px-4 py-2 bg-red-100 text-red-800 text-xs text-center">
      {socketError}
    </div>
  ) : null;

  // Group messages by date
  const groupedMessages: { date: string; messages: typeof chatMessages }[] = [];
  let currentDate = '';
  chatMessages.forEach((msg) => {
    const msgDate = new Date(msg.created_at).toLocaleDateString('pt-BR');
    if (msgDate !== currentDate) {
      currentDate = msgDate;
      groupedMessages.push({ date: msgDate, messages: [] });
    }
    groupedMessages[groupedMessages.length - 1].messages.push(msg);
  });

  return (
    <div className="flex flex-col h-screen bg-[#ECE5DD] dark:bg-gray-950">
      {/* Header */}
      <div className="bg-[#075E54] dark:bg-gray-900 text-white px-4 py-3 flex items-center gap-3 flex-shrink-0 pt-safe">
        <button
          onClick={() => navigate('/messages')}
          className="p-1 rounded-full hover:bg-white/10 transition-colors"
        >
          <ArrowLeft size={22} />
        </button>

        <button
          className="flex items-center gap-3"
          onClick={() => navigate(`/profile/${otherUser?.username}`)}
        >
          <Avatar
            src={otherUser?.avatar_url}
            fallback={otherUser?.display_name}
            size="sm"
            online={Math.random() > 0.5}
          />
          <div>
            <p className="font-semibold text-sm">{otherUser?.display_name}</p>
            <p className="text-xs text-white/60">@{otherUser?.username}</p>
          </div>
        </button>
      </div>

      {showSocketError}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {chatMessages.length === 0 ? (
          <div className="text-center py-10">
            <Avatar
              src={otherUser?.avatar_url}
              fallback={otherUser?.display_name}
              size="xl"
              className="mx-auto mb-3"
            />
            <p className="font-bold text-gray-900 dark:text-white">{otherUser?.display_name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Envie uma mensagem para iniciar a conversa!
            </p>
          </div>
        ) : (
          groupedMessages.map(({ date, messages: msgs }) => (
            <div key={date}>
              <div className="flex justify-center my-3">
                <span className="bg-white/80 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 text-xs px-3 py-1 rounded-full shadow-sm">
                  {date}
                </span>
              </div>
              {msgs.map((msg, index) => {
                const isMe = msg.sender_id === user.id;
                const prevMsg = msgs[index - 1];
                const nextMsg = msgs[index + 1];
                const isSameAsPrev = prevMsg?.sender_id === msg.sender_id;
                const isSameAsNext = nextMsg?.sender_id === msg.sender_id;

                return (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex gap-2 items-end mb-0.5',
                      isMe ? 'flex-row-reverse' : 'flex-row',
                      !isSameAsNext && 'mb-2'
                    )}
                  >
                    {!isMe && (
                      <div className="w-6 flex-shrink-0">
                        {!isSameAsNext && (
                          <Avatar
                            src={msg.sender?.avatar_url}
                            fallback={msg.sender?.display_name}
                            size="xs"
                          />
                        )}
                      </div>
                    )}

                    <div
                      className={cn(
                        'max-w-[75%] px-3 py-2 shadow-sm',
                        isMe
                          ? 'bg-[#d9fdd3] dark:bg-[#005c4b] text-gray-900 dark:text-white rounded-tl-2xl rounded-tr-md rounded-bl-2xl rounded-br-2xl'
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-tr-2xl rounded-tl-md rounded-br-2xl rounded-bl-2xl',
                        !isSameAsPrev && !isMe && 'rounded-tl-2xl',
                        !isSameAsPrev && isMe && 'rounded-tr-2xl'
                      )}
                    >
                      <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                      <p className={cn('text-[10px] mt-1 text-right', isMe ? 'text-[#075E54] dark:text-[#25D366]/70' : 'text-gray-400')}>
                        {formatRelativeTime(msg.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-[#ECE5DD] dark:bg-gray-900 px-3 py-3 flex-shrink-0 pb-safe">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Digite uma mensagem..."
            className="flex-1 bg-white dark:bg-gray-800 rounded-full px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#25D366] shadow-sm"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="w-10 h-10 bg-[#25D366] hover:bg-[#1db954] disabled:opacity-50 disabled:cursor-not-allowed rounded-full flex items-center justify-center transition-colors shadow-sm active:scale-95"
          >
            <Send size={18} className="text-white ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
