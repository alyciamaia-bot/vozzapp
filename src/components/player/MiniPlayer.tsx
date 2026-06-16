import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatDuration, cn } from '../../lib/utils';
import { Avatar } from '../ui/Avatar';
import { useNavigate } from 'react-router-dom';

export const MiniPlayer: React.FC = () => {
  const { player, setIsPlaying, setCurrentPost, setCurrentTime, setDuration } = useStore();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [localTime, setLocalTime] = useState(0);
  const [localDuration, setLocalDuration] = useState(0);

  const navigate = useNavigate();

  const { currentPost, isPlaying } = player;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentPost) return;

    if (isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying, currentPost]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      setLocalTime(audio.currentTime);
      setCurrentTime(audio.currentTime);
    };

    const handleLoaded = () => {
      setLocalDuration(audio.duration);
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setLocalTime(0);
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', handleLoaded);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', handleLoaded);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentPost, setCurrentTime, setDuration, setIsPlaying]);

  useEffect(() => {
    if (currentPost && audioRef.current) {
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      }
    }
  }, [currentPost?.id]);

  if (!currentPost) return null;

  const progress = localDuration > 0 ? (localTime / localDuration) * 100 : 0;

  return (
    <div
      className={cn(
        'fixed bottom-16 left-0 right-0 z-40 mx-3 mb-2',
        'md:bottom-4 md:left-auto md:right-4 md:w-80 md:mx-0'
      )}
    >
      <audio ref={audioRef} src={currentPost.audio_url} preload="auto" />

      <div className="bg-[#075E54] dark:bg-gray-900 rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
        {/* Progress bar */}
        <div className="h-1 bg-white/20">
          <div
            className="h-full bg-[#25D366] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center gap-3 p-3">
          {/* Avatar */}
          <div
            className="cursor-pointer flex-shrink-0"
            onClick={() => navigate(`/profile/${currentPost.user?.username}`)}
          >
            <Avatar
              src={currentPost.user?.avatar_url}
              fallback={currentPost.user?.display_name}
              size="sm"
            />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate">{currentPost.titulo}</p>
            <p className="text-white/60 text-xs truncate">{currentPost.user?.display_name}</p>
          </div>

          {/* Time */}
          <span className="text-white/50 text-xs font-mono flex-shrink-0">
            {formatDuration(localTime)}
          </span>

          {/* Play/Pause */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-9 h-9 bg-[#25D366] rounded-full flex items-center justify-center hover:bg-[#1db954] transition-colors flex-shrink-0"
          >
            {isPlaying ? <Pause size={16} className="text-white" /> : <Play size={16} className="text-white ml-0.5" />}
          </button>

          {/* Close */}
          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentPost(null);
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
