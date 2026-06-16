import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Layout } from '../components/layout/Layout';
import { AudioCard } from '../components/feed/AudioCard';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { CATEGORIES, CATEGORY_ICONS } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { mockUsers } from '../lib/mockData';
import { supabase } from '../lib/supabase';
import { User } from '../types';

export const Explore: React.FC = () => {
  const { posts } = useStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filtered = posts.filter((post) => {
    const matchesSearch =
      !searchQuery ||
      post.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.descricao?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.user?.display_name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = !selectedCategory || post.categoria === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const [searchedUsers, setSearchedUsers] = useState<User[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    const q = searchQuery.trim();
    if (!q) {
      setSearchedUsers([]);
      return;
    }

    setSearchLoading(true);
    const timer = setTimeout(async () => {
      try {
        const term = `%${q.replace(/%/g, '')}%`;
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .or(`display_name.ilike.${term},username.ilike.${term}`)
          .limit(50);

        if (!mounted) return;
        if (error || !data) {
          // fallback to mock users
          // eslint-disable-next-line no-console
          console.warn('[explore] supabase search failed, falling back to mockUsers', error);
          setSearchedUsers(
            mockUsers.filter(
              (u) =>
                u.display_name.toLowerCase().includes(q.toLowerCase()) ||
                u.username.toLowerCase().includes(q.toLowerCase())
            )
          );
        } else {
          setSearchedUsers(data as User[]);
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[explore] search exception', err);
        setSearchedUsers(
          mockUsers.filter(
            (u) =>
              u.display_name.toLowerCase().includes(q.toLowerCase()) ||
              u.username.toLowerCase().includes(q.toLowerCase())
          )
        );
      } finally {
        if (mounted) setSearchLoading(false);
      }
    }, 300);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  // Debug: log search state when running in development
  if ((import.meta as any).env.MODE !== 'production') {
    // eslint-disable-next-line no-console
    console.debug('[explore] searchQuery=', searchQuery, 'searchedUsers=', searchedUsers.length, 'searchLoading=', searchLoading);
  }

  const popularCategories = CATEGORIES.map((cat) => ({
    name: cat,
    count: posts.filter((p) => p.categoria === cat).length,
  })).sort((a, b) => b.count - a.count);

  return (
    <Layout>
      {/* Search */}
      <div className="sticky top-14 z-20 bg-white dark:bg-gray-900 p-3 border-b border-gray-100 dark:border-gray-800">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar áudios, usuários, categorias..."
            className="w-full pl-10 pr-10 py-2.5 bg-gray-100 dark:bg-gray-800 rounded-xl text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:bg-white dark:focus:bg-gray-700 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="p-3">
        {/* Users results */}
        {searchQuery && searchedUsers.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Usuários</h3>
            <div className="bg-white dark:bg-gray-900 rounded-2xl divide-y divide-gray-50 dark:divide-gray-800 overflow-hidden">
              {searchedUsers.map((u) => (
                <button
                  key={u.id}
                  className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  onClick={() => navigate(`/profile/${u.username}`)}
                >
                  <Avatar src={u.avatar_url} fallback={u.display_name} size="sm" />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{u.display_name}</p>
                    <p className="text-xs text-gray-500">@{u.username}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Categories */}
        {!searchQuery && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Categorias</h3>
            <div className="grid grid-cols-2 gap-2">
              {popularCategories.map(({ name, count }) => (
                <button
                  key={name}
                  onClick={() =>
                    setSelectedCategory(selectedCategory === name ? null : name)
                  }
                  className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all text-left ${
                    selectedCategory === name
                      ? 'border-[#25D366] bg-[#25D366]/10 text-[#25D366]'
                      : 'border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-[#25D366]/30'
                  }`}
                >
                  <span className="text-2xl">{CATEGORY_ICONS[name]}</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{name}</p>
                    <p className="text-xs text-gray-400">{count} áudios</p>
                  </div>

                </button>
              ))}
            </div>
          </div>
        )}

        {searchQuery && !searchLoading && searchedUsers.length === 0 && (
          <div className="mb-4 text-center text-sm text-gray-500">Nenhum usuário encontrado</div>
        )}

        {/* Selected category badge */}
        {selectedCategory && (
          <div className="flex items-center gap-2 mb-3">
            <span className="text-sm text-gray-600 dark:text-gray-400">Filtrando por:</span>
            <Badge variant="default">
              {CATEGORY_ICONS[selectedCategory]} {selectedCategory}
            </Badge>
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Results title */}
        {(searchQuery || selectedCategory) && (
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
          </h3>
        )}

        {/* Audio results */}
        {!searchQuery && !selectedCategory && (
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            🔥 Em alta
          </h3>
        )}

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">🔍</div>
              <p className="text-gray-500 dark:text-gray-400">Nenhum resultado encontrado</p>
            </div>
          ) : (
            filtered
              .sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0))
              .map((post) => <AudioCard key={post.id} post={post} />)
          )}
        </div>
      </div>
    </Layout>
  );
};
