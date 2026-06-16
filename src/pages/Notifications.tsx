import React from 'react';
import { Bell, Heart, MessageCircle, UserPlus, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Layout } from '../components/layout/Layout';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { formatRelativeTime, cn } from '../lib/utils';
import { Notification } from '../types';

export const Notifications: React.FC = () => {
  const { user, notifications, markNotificationRead, markAllNotificationsRead } = useStore();
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const hasUnread = notifications.some((n) => !n.read);

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'like':
        return <Heart size={16} className="text-red-500 fill-current" />;
      case 'comment':
        return <MessageCircle size={16} className="text-[#25D366]" />;
      case 'follow':
        return <UserPlus size={16} className="text-[#075E54]" />;
      default:
        return <Bell size={16} className="text-gray-400" />;
    }
  };

  const getNotificationText = (notif: Notification) => {
    switch (notif.type) {
      case 'like':
        return 'curtiu sua publicação';
      case 'comment':
        return 'comentou na sua publicação';
      case 'follow':
        return 'começou a te seguir';
      case 'mention':
        return 'te mencionou em um comentário';
      default:
        return 'interagiu com você';
    }
  };

  const getNotificationBg = (type: Notification['type']) => {
    switch (type) {
      case 'like':
        return 'bg-red-50 dark:bg-red-900/10';
      case 'comment':
        return 'bg-[#25D366]/10';
      case 'follow':
        return 'bg-blue-50 dark:bg-blue-900/10';
      default:
        return 'bg-gray-50 dark:bg-gray-800';
    }
  };

  return (
    <Layout>
      <div className="p-3">
        {/* Header Actions */}
        {hasUnread && (
          <div className="flex justify-end mb-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllNotificationsRead}
            >
              <CheckCheck size={16} />
              Marcar todas como lidas
            </Button>
          </div>
        )}

        {notifications.length === 0 ? (
          <div className="text-center py-20">
            <Bell size={48} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
            <h3 className="font-bold text-gray-900 dark:text-white mb-1">Sem notificações</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Quando alguém interagir com você, aparecerá aqui!
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 divide-y divide-gray-50 dark:divide-gray-800">
            {notifications.map((notif) => (
              <button
                key={notif.id}
                className={cn(
                  'w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left',
                  !notif.read && 'bg-[#25D366]/5 dark:bg-[#25D366]/5'
                )}
                onClick={() => {
                  markNotificationRead(notif.id);
                  if (notif.type === 'follow') {
                    navigate(`/profile/${notif.actor?.username}`);
                  }
                }}
              >
                {/* Actor avatar with icon */}
                <div className="relative flex-shrink-0">
                  <Avatar
                    src={notif.actor?.avatar_url}
                    fallback={notif.actor?.display_name}
                    size="md"
                  />
                  <div className={cn(
                    'absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center',
                    getNotificationBg(notif.type),
                    'ring-2 ring-white dark:ring-gray-900'
                  )}>
                    {getNotificationIcon(notif.type)}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-white">
                    <span className="font-semibold">{notif.actor?.display_name}</span>
                    {' '}
                    <span className="text-gray-600 dark:text-gray-400">{getNotificationText(notif)}</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {formatRelativeTime(notif.created_at)}
                  </p>
                </div>

                {/* Unread indicator */}
                {!notif.read && (
                  <div className="w-2 h-2 bg-[#25D366] rounded-full flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
