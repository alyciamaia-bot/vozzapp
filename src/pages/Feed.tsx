import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Layout } from '../components/layout/Layout';
import { AudioCard } from '../components/feed/AudioCard';
import { AudioPost } from '../types';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { CATEGORIES } from '../lib/utils';
import { Users, Globe } from 'lucide-react';

export const Feed: React.FC = () => {
  const { posts, user, following, updatePost } = useStore();
  const [activeTab, setActiveTab] = useState<'todos' | 'seguindo'>('todos');
  const [editingPost, setEditingPost] = useState<AudioPost | null>(null);

  const filteredPosts = activeTab === 'seguindo'
    ? posts.filter((p) => following.has(p.user_id))
    : posts;

  const handleEditPost = (updates: Partial<AudioPost>) => {
    if (!editingPost) return;
    updatePost(editingPost.id, updates);
    setEditingPost(null);
  };

  return (
    <Layout>
      {/* Tabs */}
      <div className="sticky top-14 z-20 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="flex max-w-2xl mx-auto">
          <button
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'todos'
                ? 'border-[#25D366] text-[#25D366]'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('todos')}
          >
            <Globe size={16} />
            Para Você
          </button>
          <button
            className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold border-b-2 transition-all ${
              activeTab === 'seguindo'
                ? 'border-[#25D366] text-[#25D366]'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
            onClick={() => setActiveTab('seguindo')}
          >
            <Users size={16} />
            Seguindo
          </button>
        </div>
      </div>

      {/* Feed */}
      <div className="p-3 space-y-3">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎙️</div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              {activeTab === 'seguindo' ? 'Nenhum áudio de quem você segue' : 'Nenhum áudio no feed'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              {activeTab === 'seguindo'
                ? 'Siga outros usuários para ver seus áudios aqui!'
                : 'Seja o primeiro a publicar um áudio!'}
            </p>
            {!user && (
              <p className="text-sm text-[#25D366] mt-4 font-medium">
                Faça login para ver mais conteúdos
              </p>
            )}
          </div>
        ) : (
          filteredPosts.map((post) => (
            <AudioCard
              key={post.id}
              post={post}
              onEdit={setEditingPost}
            />
          ))
        )}
      </div>

      {/* Edit Modal */}
      {editingPost && (
        <EditPostModal
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onSave={handleEditPost}
        />
      )}
    </Layout>
  );
};

interface EditPostModalProps {
  post: AudioPost;
  onClose: () => void;
  onSave: (updates: Partial<AudioPost>) => void;
}

const EditPostModal: React.FC<EditPostModalProps> = ({ post, onClose, onSave }) => {
  const [titulo, setTitulo] = useState(post.titulo);
  const [descricao, setDescricao] = useState(post.descricao || '');
  const [categoria, setCategoria] = useState(post.categoria);
  const [visibilidade, setVisibilidade] = useState(post.visibilidade);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ titulo, descricao, categoria: categoria as AudioPost['categoria'], visibilidade, updated_at: new Date().toISOString() });
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Editar publicação">
      <form onSubmit={handleSave} className="p-5 space-y-4">
        <Input
          label="Título"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={100}
          required
        />

        <Textarea
          label="Descrição (opcional)"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          maxLength={500}
          rows={3}
          placeholder="Sobre o que é esse áudio?"
        />

        <Select
          label="Categoria"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value as typeof categoria)}
          options={CATEGORIES.map((c) => ({ value: c, label: c }))}
        />

        <Select
          label="Visibilidade"
          value={visibilidade}
          onChange={(e) => setVisibilidade(e.target.value as typeof visibilidade)}
          options={[
            { value: 'publico', label: '🌍 Público' },
            { value: 'apenas_seguidores', label: '🔒 Apenas seguidores' },
          ]}
        />

        <div className="flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={onClose} type="button">
            Cancelar
          </Button>
          <Button type="submit" className="flex-1">
            Salvar alterações
          </Button>
        </div>
      </form>
    </Modal>
  );
};
