import React from 'react';
import { Home, Search, PlusCircle, Bell, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/utils';
import { Badge } from '../ui/Badge';

export const MobileNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, unreadNotificationsCount } = useStore();

  const tabs = [
    { path: '/', icon: Home, label: 'Feed' },
    { path: '/explore', icon: Search, label: 'Explorar' },
    { path: '/publish', icon: PlusCircle, label: 'Publicar', special: true },
    { path: '/notifications', icon: Bell, label: 'Notificações', badge: unreadNotificationsCount },
    {
      path: user ? `/profile/${user.username}` : '/login',
      icon: User,
      label: 'Perfil',
    },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 safe-area-bottom">
      <div className="flex items-center justify-around max-w-2xl mx-auto">
        {tabs.map((tab) => {
          const active = isActive(tab.path);
          const Icon = tab.icon;

          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 flex-1 py-2 px-1 relative transition-all',
                tab.special
                  ? 'text-[#25D366]'
                  : active
                  ? 'text-[#25D366]'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400'
              )}
            >
              {tab.special ? (
                <div className="w-12 h-12 bg-[#25D366] rounded-2xl flex items-center justify-center shadow-lg -mt-6 ring-4 ring-white dark:ring-gray-900">
                  <Icon size={24} className="text-white" />
                </div>
              ) : (
                <div className="relative">
                  <Icon size={24} strokeWidth={active ? 2.5 : 1.8} />
                  {tab.badge && tab.badge > 0 ? (
                    <span className="absolute -top-1 -right-1">
                      <Badge variant="count">{tab.badge > 9 ? '9+' : tab.badge}</Badge>
                    </span>
                  ) : null}
                </div>
              )}
              {!tab.special && (
                <span className={cn('text-[10px] font-medium', active && 'font-bold')}>
                  {tab.label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
