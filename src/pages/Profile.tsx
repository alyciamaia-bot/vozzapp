import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Settings, MessageCircle, UserPlus, UserMinus, Camera, Edit3, Calendar, Mic } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Layout } from '../components/layout/Layout';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { AudioCard } from '../components/feed/AudioCard';
import { Modal } from '../components/ui/Modal';
import { Input, Textarea } from '../components/ui/Input';
import { mockUsers } from '../lib/mockData';
import { formatCount } from '../lib/utils';
import { createConversation } from '../lib/chatApi';

export const Profile: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user, posts, isFollowing, toggleFollow, updateProfile } = useStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'posts' | 'curtidos'>('posts');
  const [showEditModal, setShowEditModal] = useState(false);

  // Find the profile user
  const profileUser =
    username === user?.username
      ? user
      : mockUsers.find((u) => u.username === username);

  if (!profileUser) {
    return (
      <Layout>
        <div className="text-center py-20">
          <div className="text-5xl mb-4">😕</div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Usuário não encontrado</h3>
        </div>
      </Layout>
    );
  }

  const isOwnProfile = user?.id === profileUser.id || username === user?.username;
  const isFollowingUser = !isOwnProfile && isFollowing(profileUser.id);

  const userPosts = posts.filter((p) => p.user_id === profileUser.id || (isOwnProfile && p.user_id === user?.id));
  const likedPosts = posts.filter((p) => p.is_liked);

  const handleFollow = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    toggleFollow(profileUser.id);
  };

  const handleMessage = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    const data = await createConversation(profileUser.id);
    if (!data?.id) {
      return;
    }

    navigate(`/messages/${data.id}`);
  };

  const joinDate = new Date(profileUser.created_at).toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <Layout>
      {/* Profile Header */}
      <div className="bg-white dark:bg-gray-900">
        {/* Cover */}
        <div className="h-28 bg-gradient-to-r from-[#075E54] to-[#25D366] relative">
          {isOwnProfile && (
            <button className="absolute bottom-2 right-2 p-1.5 bg-black/30 rounded-full text-white">
              <Camera size={16} />
            </button>
          )}
        </div>

        {/* Avatar & Actions */}
        <div className="px-4 pb-4">
          <div className="flex items-end justify-between -mt-10 mb-3">
            <div className="relative">
              <Avatar
                src={profileUser.avatar_url}
                fallback={profileUser.display_name}
                size="xl"
                className="ring-4 ring-white dark:ring-gray-900"
              />
              {isOwnProfile && (
                <button
                  className="absolute bottom-0 right-0 w-7 h-7 bg-[#25D366] rounded-full flex items-center justify-center ring-2 ring-white dark:ring-gray-900"
                  onClick={() => setShowEditModal(true)}
                >
                  <Camera size={14} className="text-white" />
                </button>
              )}
            </div>

            <div className="flex gap-2 mt-2">
              {isOwnProfile ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowEditModal(true)}
                  >
                    <Edit3 size={16} />
                    Editar perfil
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => navigate('/settings')}
                  >
                    <Settings size={18} />
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant={isFollowingUser ? 'outline' : 'primary'}
                    size="sm"
                    onClick={handleFollow}
                  >
                    {isFollowingUser ? (
                      <>
                        <UserMinus size={16} /> Seguindo
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} /> Seguir
                      </>
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleMessage}>
                    <MessageCircle size={16} />
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Info */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{profileUser.display_name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">@{profileUser.username}</p>

            {profileUser.bio && (
              <p className="text-sm text-gray-700 dark:text-gray-300 mt-2 leading-relaxed">
                {profileUser.bio}
              </p>
            )}

            <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
              <Calendar size={12} />
              <span>Entrou em {joinDate}</span>
            </div>

            {/* Stats */}
            <div className="flex gap-6 mt-3">
              <div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {formatCount(userPosts.length)}
                </span>
                <span className="text-gray-500 dark:text-gray-400 text-sm ml-1">publicações</span>
              </div>
              <div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {formatCount(profileUser.followers_count || 0)}
                </span>
                <span className="text-gray-500 dark:text-gray-400 text-sm ml-1">seguidores</span>
              </div>
              <div>
                <span className="font-bold text-gray-900 dark:text-white">
                  {formatCount(profileUser.following_count || 0)}
                </span>
                <span className="text-gray-500 dark:text-gray-400 text-sm ml-1">seguindo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-t border-gray-100 dark:border-gray-800">
          <button
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'posts'
                ? 'border-[#25D366] text-[#25D366]'
                : 'border-transparent text-gray-500 dark:text-gray-400'
            }`}
            onClick={() => setActiveTab('posts')}
          >
            <Mic size={16} />
            Áudios
          </button>
          {isOwnProfile && (
            <button
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold border-b-2 transition-all ${
                activeTab === 'curtidos'
                  ? 'border-[#25D366] text-[#25D366]'
                  : 'border-transparent text-gray-500 dark:text-gray-400'
              }`}
              onClick={() => setActiveTab('curtidos')}
            >
              ❤️ Curtidos
            </button>
          )}
        </div>
      </div>

      {/* Posts */}
      <div className="p-3 space-y-3">
        {activeTab === 'posts' ? (
          userPosts.length === 0 ? (
            <div className="text-center py-16">
              <Mic size={48} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {isOwnProfile ? 'Você ainda não publicou nenhum áudio' : 'Nenhum áudio publicado'}
              </p>
              {isOwnProfile && (
                <Button className="mt-4" onClick={() => navigate('/publish')}>
                  Publicar primeiro áudio
                </Button>
              )}
            </div>
          ) : (
            userPosts.map((post) => (
              <AudioCard key={post.id} post={post} />
            ))
          )
        ) : (
          likedPosts.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-3">❤️</div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                Você ainda não curtiu nenhum áudio
              </p>
            </div>
          ) : (
            likedPosts.map((post) => (
              <AudioCard key={post.id} post={post} />
            ))
          )
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <EditProfileModal
          user={profileUser}
          onClose={() => setShowEditModal(false)}
          onSave={updateProfile}
        />
      )}
    </Layout>
  );
};

import { User } from '../types';

interface EditProfileModalProps {
  user: User | null;
  onClose: () => void;
  onSave: (updates: Partial<User>) => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ user, onClose, onSave }) => {
  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [username, setUsername] = useState(user?.username || '');
  const [loading, setLoading] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    onSave({ display_name: displayName, bio, username });
    setLoading(false);
    onClose();
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Editar perfil">
      <form onSubmit={handleSave} className="p-5 space-y-4">
        {/* Avatar */}
        <div className="flex justify-center">
          <div className="relative">
            <Avatar
              src={user?.avatar_url}
              fallback={user?.display_name}
              size="xl"
            />
            <button
              type="button"
              className="absolute bottom-0 right-0 w-8 h-8 bg-[#25D366] rounded-full flex items-center justify-center ring-2 ring-white dark:ring-gray-900"
            >
              <Camera size={16} className="text-white" />
            </button>
          </div>
        </div>

        <Input
          label="Nome de exibição"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Seu nome"
          required
        />

        <Input
          label="Nome de usuário"
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase())}
          placeholder="seunome"
        />

        <Textarea
          label="Biografia"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Conte um pouco sobre você..."
          maxLength={300}
          rows={3}
        />
        <div className="flex justify-end">
          <span className="text-xs text-gray-400">{bio.length}/300</span>
        </div>

        <div className="flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={onClose} type="button">
            Cancelar
          </Button>
          <Button type="submit" className="flex-1" loading={loading}>
            Salvar
          </Button>
        </div>
      </form>
    </Modal>
  );
};
