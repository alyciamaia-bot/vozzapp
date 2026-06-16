import React from 'react';
import { Bell, Sun, Moon, Search, MessageCircle } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useNavigate, useLocation } from 'react-router-dom';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';

export const Header: React.FC = () => {
  const { user, theme, toggleTheme, unreadNotificationsCount, conversations } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const unreadMessages = conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0);

  const getTitle = () => {
    const path = location.pathname;
    if (path === '/') return null; // Show logo
    if (path === '/explore') return 'Explorar';
    if (path === '/notifications') return 'Notificações';
    if (path === '/messages') return 'Mensagens';
    if (path === '/settings') return 'Configurações';
    if (path.startsWith('/profile')) return 'Perfil';
    if (path.startsWith('/messages/')) return 'Conversa';
    return null;
  };

  const title = getTitle();

  return (
    <header className="sticky top-0 z-30 bg-[#075E54] dark:bg-gray-900 shadow-md">
      <div className="max-w-2xl mx-auto flex items-center justify-between px-4 h-14">
        {/* Logo or Page Title */}
        <div className="flex items-center gap-2">
          {!title ? (
            <button onClick={() => navigate('/')} className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#25D366] rounded-xl flex items-center justify-center shadow-sm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
                </svg>
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                Voz<span className="text-[#25D366]">Zap</span>
              </span>
            </button>
          ) : (
            <h1 className="font-bold text-lg text-white">{title}</h1>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => navigate('/explore')}
            className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Search size={20} />
          </button>

          <button
            onClick={() => navigate('/messages')}
            className="relative p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <MessageCircle size={20} />
            {unreadMessages > 0 && (
              <span className="absolute -top-0.5 -right-0.5">
                <Badge variant="count">{unreadMessages}</Badge>
              </span>
            )}
          </button>

          <button
            onClick={() => navigate('/notifications')}
            className="relative p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Bell size={20} />
            {unreadNotificationsCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5">
                <Badge variant="count">{unreadNotificationsCount}</Badge>
              </span>
            )}
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {user && (
            <button onClick={() => navigate(`/profile/${user.username}`)} className="ml-1">
              <Avatar src={user.avatar_url} fallback={user.display_name} size="sm" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
