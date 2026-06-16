import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Layout } from '../components/layout/Layout';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { formatRelativeTime } from '../lib/utils';
import { fetchConversations } from '../lib/chatApi';
import { Conversation } from '../types';

export const Messages: React.FC = () => {
  const { conversations, user } = useStore();
  const [loadedConversations, setLoadedConversations] = useState<Conversation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    let mounted = true;
    setLoading(true);

    fetchConversations()
      .then((data) => {
        if (!mounted || !data) return;
        const mapped = data.map((conv: any) => {
          const otherUser = conv.participant_1?.id === user.id ? conv.participant_2 : conv.participant_1;
          return {
            ...conv,
            other_user: otherUser,
            participant_1: conv.participant_1?.id ?? conv.participant_1,
            participant_2: conv.participant_2?.id ?? conv.participant_2,
          } as Conversation;
        });
        setLoadedConversations(mapped);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [user]);

  if (!user) {
    navigate('/login');
    return null;
  }

  const conversationsToShow = loadedConversations ?? conversations;

  return (
    <Layout>
      <div className="p-3">
        {conversationsToShow.length === 0 && !loading ? (
          <div className="text-center py-20">
            <MessageCircle size={48} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
            <h3 className="font-bold text-gray-900 dark:text-white mb-1">Nenhuma mensagem</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Visite perfis de outros usuários para iniciar uma conversa!
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 divide-y divide-gray-50 dark:divide-gray-800">
            {conversationsToShow.map((conv) => {
              const hasUnread = (conv.unread_count || 0) > 0;
              const isMe = conv.last_message?.sender_id === user.id;

              return (
                <button
                  key={conv.id}
                  className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
                  onClick={() => navigate(`/messages/${conv.id}`)}
                >
                  <div className="relative flex-shrink-0">
                    <Avatar
                      src={conv.other_user?.avatar_url}
                      fallback={conv.other_user?.display_name}
                      size="md"
                      online={Math.random() > 0.5}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-semibold truncate ${hasUnread ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                        {conv.other_user?.display_name}
                      </span>
                      <span className="text-xs text-gray-400 flex-shrink-0">
                        {conv.last_message ? formatRelativeTime(conv.last_message.created_at) : ''}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className={`text-sm truncate ${hasUnread ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-500 dark:text-gray-400'}`}>
                        {isMe ? <span className="text-gray-400">Você: </span> : null}
                        {conv.last_message?.content || 'Iniciar conversa'}
                      </p>
                      {hasUnread && (
                        <Badge variant="count">{conv.unread_count}</Badge>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};
