import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, MoreVertical, Pencil, Trash2, Lock } from 'lucide-react';
import { AudioPost, Comment } from '../../types';
import { useStore } from '../../store/useStore';
import { formatRelativeTime, formatCount, cn } from '../../lib/utils';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { AudioPlayer } from '../player/AudioPlayer';
import { ConfirmModal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { useNavigate } from 'react-router-dom';

interface AudioCardProps {
  post: AudioPost;
  onEdit?: (post: AudioPost) => void;
}

export const AudioCard: React.FC<AudioCardProps> = ({ post, onEdit }) => {
  const { user, toggleLike, addComment, deleteComment, deletePost, comments } = useStore();
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const postComments = comments.filter((c) => c.post_id === post.id);
  const isOwner = user?.id === post.user_id;

  const handleLike = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    toggleLike(post.id);
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!commentText.trim()) return;
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 300));
    addComment(post.id, commentText.trim());
    setCommentText('');
    setIsSubmitting(false);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post.titulo,
        text: post.descricao || '',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden hover:border-[#25D366]/30 transition-all">
        {/* Header */}
        <div className="flex items-start gap-3 p-4">
          <button onClick={() => navigate(`/profile/${post.user?.username}`)}>
            <Avatar
              src={post.user?.avatar_url}
              fallback={post.user?.display_name}
              size="md"
            />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => navigate(`/profile/${post.user?.username}`)}
                className="font-semibold text-gray-900 dark:text-white text-sm hover:text-[#25D366] transition-colors"
              >
                {post.user?.display_name}
              </button>
              <span className="text-gray-400 text-xs">@{post.user?.username}</span>
              {post.visibilidade === 'apenas_seguidores' && (
                <Lock size={12} className="text-gray-400" />
              )}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-gray-400 text-xs">{formatRelativeTime(post.created_at)}</span>
              <span className="text-gray-300 dark:text-gray-700">·</span>
              <Badge variant="category">{post.categoria}</Badge>
            </div>
          </div>

          {/* Menu */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <MoreVertical size={18} />
            </button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 z-20 overflow-hidden">
                  {isOwner && (
                    <>
                      <button
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        onClick={() => {
                          setShowMenu(false);
                          onEdit?.(post);
                        }}
                      >
                        <Pencil size={16} className="text-[#25D366]" />
                        Editar publicação
                      </button>
                      <button
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        onClick={() => {
                          setShowMenu(false);
                          setShowDeleteModal(true);
                        }}
                      >
                        <Trash2 size={16} />
                        Excluir publicação
                      </button>
                    </>
                  )}
                  <button
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    onClick={() => {
                      setShowMenu(false);
                      handleShare();
                    }}
                  >
                    <Share2 size={16} className="text-[#25D366]" />
                    Compartilhar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Title & Description */}
        <div className="px-4 pb-3">
          <h3 className="font-bold text-gray-900 dark:text-white text-base mb-1">{post.titulo}</h3>
          {post.descricao && (
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed line-clamp-2">
              {post.descricao}
            </p>
          )}
        </div>

        {/* Player */}
        <div className="px-4 pb-3">
          <AudioPlayer post={post} compact />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 px-4 pb-4 border-t border-gray-50 dark:border-gray-800 pt-3">
          <button
            onClick={handleLike}
            className={cn(
              'flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all',
              post.is_liked
                ? 'text-red-500 bg-red-50 dark:bg-red-900/20'
                : 'text-gray-500 dark:text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
            )}
          >
            <Heart
              size={18}
              className={cn('transition-all', post.is_liked && 'fill-current scale-110')}
            />
            <span>{formatCount(post.likes_count || 0)}</span>
          </button>

          <button
            onClick={() => {
              if (!user) navigate('/login');
              else setShowComments(!showComments);
            }}
            className={cn(
              'flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all',
              showComments
                ? 'text-[#25D366] bg-[#25D366]/10'
                : 'text-gray-500 dark:text-gray-400 hover:text-[#25D366] hover:bg-[#25D366]/10'
            )}
          >
            <MessageCircle size={18} />
            <span>{formatCount(post.comments_count || 0)}</span>
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-[#25D366] hover:bg-[#25D366]/10 transition-all ml-auto"
          >
            <Share2 size={18} />
          </button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 p-4">
            {/* Add comment */}
            {user && (
              <form onSubmit={handleComment} className="flex gap-2 mb-4">
                <Avatar src={user.avatar_url} fallback={user.display_name} size="sm" />
                <div className="flex-1 flex gap-2">
                  <Input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Adicionar comentário..."
                    className="flex-1 text-sm py-2"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    loading={isSubmitting}
                    disabled={!commentText.trim()}
                  >
                    Enviar
                  </Button>
                </div>
              </form>
            )}

            {/* Comments list */}
            <div className="space-y-3">
              {postComments.length === 0 ? (
                <p className="text-center text-gray-400 text-sm py-4">Seja o primeiro a comentar!</p>
              ) : (
                postComments.map((comment: Comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    currentUserId={user?.id}
                    onDelete={() => deleteComment(comment.id)}
                  />
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={() => deletePost(post.id)}
        title="Excluir publicação"
        message="Tem certeza que deseja excluir essa publicação? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        danger
      />
    </>
  );
};

interface CommentItemProps {
  comment: Comment;
  currentUserId?: string;
  onDelete: () => void;
}

const CommentItem: React.FC<CommentItemProps> = ({ comment, currentUserId, onDelete }) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();
  const isOwner = currentUserId === comment.user_id;

  return (
    <>
      <div className="flex gap-2">
        <button onClick={() => navigate(`/profile/${comment.user?.username}`)}>
          <Avatar src={comment.user?.avatar_url} fallback={comment.user?.display_name} size="xs" />
        </button>
        <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-gray-900 dark:text-white">
                {comment.user?.display_name}
              </span>
              <span className="text-[10px] text-gray-400">{formatRelativeTime(comment.created_at)}</span>
            </div>
            {isOwner && (
              <button
                onClick={() => setShowConfirm(true)}
                className="text-gray-300 hover:text-red-400 transition-colors"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">{comment.content}</p>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={onDelete}
        title="Excluir comentário"
        message="Deseja excluir este comentário?"
        confirmText="Excluir"
        danger
      />
    </>
  );
};
