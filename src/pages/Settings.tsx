import React, { useState } from 'react';
import { Sun, Moon, LogOut, ChevronRight, Bell, Shield, HelpCircle, Info, Palette } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Layout } from '../components/layout/Layout';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/Modal';
import { cn } from '../lib/utils';

export const Settings: React.FC = () => {
  const { user, theme, toggleTheme, logout } = useStore();
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [notifications, setNotifications] = useState({
    likes: true,
    comments: true,
    follows: true,
    messages: true,
  });

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sections = [
    {
      title: 'Aparência',
      items: [
        {
          icon: theme === 'light' ? Moon : Sun,
          label: 'Modo escuro',
          description: theme === 'dark' ? 'Ativado' : 'Desativado',
          action: toggleTheme,
          toggle: true,
          toggleValue: theme === 'dark',
        },
      ],
    },
    {
      title: 'Notificações',
      items: [
        {
          icon: Bell,
          label: 'Curtidas',
          description: 'Quando alguém curtir seu áudio',
          toggle: true,
          toggleValue: notifications.likes,
          action: () => setNotifications((p) => ({ ...p, likes: !p.likes })),
        },
        {
          icon: Bell,
          label: 'Comentários',
          description: 'Quando alguém comentar',
          toggle: true,
          toggleValue: notifications.comments,
          action: () => setNotifications((p) => ({ ...p, comments: !p.comments })),
        },
        {
          icon: Bell,
          label: 'Novos seguidores',
          description: 'Quando alguém te seguir',
          toggle: true,
          toggleValue: notifications.follows,
          action: () => setNotifications((p) => ({ ...p, follows: !p.follows })),
        },
        {
          icon: Bell,
          label: 'Mensagens',
          description: 'Quando receber mensagem',
          toggle: true,
          toggleValue: notifications.messages,
          action: () => setNotifications((p) => ({ ...p, messages: !p.messages })),
        },
      ],
    },
    {
      title: 'Conta',
      items: [
        {
          icon: Shield,
          label: 'Privacidade',
          description: 'Configurações de privacidade',
          action: () => {},
        },
      ],
    },
    {
      title: 'Suporte',
      items: [
        {
          icon: HelpCircle,
          label: 'Ajuda & FAQ',
          description: 'Perguntas frequentes',
          action: () => {},
        },
        {
          icon: Info,
          label: 'Sobre o VozZap',
          description: 'Versão 1.0.0',
          action: () => {},
        },
      ],
    },
  ];

  return (
    <Layout>
      <div className="p-3 space-y-4">
        {/* Profile Card */}
        <div
          className="bg-white dark:bg-gray-900 rounded-2xl p-4 flex items-center gap-4 border border-gray-100 dark:border-gray-800 cursor-pointer hover:border-[#25D366]/30 transition-all"
          onClick={() => navigate(`/profile/${user.username}`)}
        >
          <Avatar src={user.avatar_url} fallback={user.display_name} size="lg" />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 dark:text-white">{user.display_name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">@{user.username}</p>
            <p className="text-xs text-[#25D366] mt-0.5">{user.email}</p>
          </div>
          <ChevronRight size={20} className="text-gray-400" />
        </div>

        {/* Settings Sections */}
        {sections.map((section) => (
          <div key={section.title}>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-1 mb-2">
              {section.title}
            </h3>
            <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 divide-y divide-gray-50 dark:divide-gray-800">
              {section.items.map((item) => {
                const Icon = item.icon;
                const hasToggle = 'toggle' in item && item.toggle;
                const toggleValue = 'toggleValue' in item ? item.toggleValue : false;
                return (
                  <button
                    key={item.label}
                    className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left"
                    onClick={item.action}
                  >
                    <div className="w-9 h-9 bg-[#ECE5DD] dark:bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Icon size={18} className="text-[#075E54] dark:text-[#25D366]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{item.label}</p>
                      {'description' in item && item.description && (
                        <p className="text-xs text-gray-400 dark:text-gray-500">{item.description}</p>
                      )}
                    </div>
                    {hasToggle ? (
                      <div
                        className={cn(
                          'w-12 h-6 rounded-full transition-all flex-shrink-0 relative',
                          toggleValue ? 'bg-[#25D366]' : 'bg-gray-200 dark:bg-gray-700'
                        )}
                      >
                        <div
                          className={cn(
                            'absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all',
                            toggleValue ? 'left-7' : 'left-1'
                          )}
                        />
                      </div>
                    ) : (
                      <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Color Theme Info */}
        <div className="bg-gradient-to-r from-[#075E54] to-[#25D366] rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Palette size={18} />
            <span className="font-semibold text-sm">Tema VozZap</span>
          </div>
          <p className="text-xs text-white/80">
            O VozZap usa as cores do WhatsApp como inspiração para criar uma experiência familiar e intuitiva.
          </p>
          <div className="flex gap-2 mt-3">
            {['#25D366', '#075E54', '#ECE5DD', '#111827'].map((color) => (
              <div
                key={color}
                className="w-6 h-6 rounded-full border-2 border-white/40"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Logout */}
        <Button
          variant="danger"
          className="w-full"
          onClick={() => setShowLogoutModal(true)}
        >
          <LogOut size={18} />
          Sair da conta
        </Button>

        <p className="text-center text-xs text-gray-400 pb-4">
          VozZap v1.0.0 · Feito com ❤️ e 🎙️
        </p>
      </div>

      <ConfirmModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
        title="Sair da conta"
        message="Tem certeza que deseja sair da sua conta?"
        confirmText="Sair"
        danger
      />
    </Layout>
  );
};
