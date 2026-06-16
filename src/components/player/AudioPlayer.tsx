import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { AudioPost } from '../../types';
import { formatDuration, cn } from '../../lib/utils';
import { useStore } from '../../store/useStore';

interface AudioPlayerProps {
  post: AudioPost;
  compact?: boolean;
  className?: string;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ post, compact = false, className }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [localTime, setLocalTime] = useState(0);
  const [localDuration, setLocalDuration] = useState(post.duracao || 0);
  const [isLoading, setIsLoading] = useState(false);
  const [localVolume, setLocalVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolume, setShowVolume] = useState(false);
  const animFrameRef = useRef<number>(0);

  const { player, setCurrentPost, setIsPlaying, setCurrentTime, setDuration } = useStore();
  const isCurrentPost = player.currentPost?.id === post.id;
  const isPlaying = isCurrentPost && player.isPlaying;

  useEffect(() => {
    if (isCurrentPost && audioRef.current) {
      audioRef.current.currentTime = player.currentTime;
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isCurrentPost && player.isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isCurrentPost, player.isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      setLocalTime(audio.currentTime);
      if (isCurrentPost) setCurrentTime(audio.currentTime);
    };

    const handleLoaded = () => {
      setLocalDuration(audio.duration);
      if (isCurrentPost) setDuration(audio.duration);
      setIsLoading(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setLocalTime(0);
      if (audio) audio.currentTime = 0;
    };

    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', handleLoaded);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', handleLoaded);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [isCurrentPost, setCurrentTime, setDuration, setIsPlaying]);

  const handlePlayPause = () => {
    if (isCurrentPost) {
      setIsPlaying(!player.isPlaying);
    } else {
      setCurrentPost(post);
      setIsPlaying(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setLocalTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
    if (isCurrentPost) setCurrentTime(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setLocalVolume(vol);
    if (audioRef.current) audioRef.current.volume = vol;
    setIsMuted(vol === 0);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      const newMuted = !isMuted;
      setIsMuted(newMuted);
      audioRef.current.volume = newMuted ? 0 : localVolume;
    }
  };

  const progress = localDuration > 0 ? (localTime / localDuration) * 100 : 0;

  // Generate waveform bars
  const waveformBars = Array.from({ length: compact ? 20 : 40 }, (_, i) => {
    const heightPercent = 20 + Math.abs(Math.sin(i * 0.8) * 60) + Math.random() * 20;
    return Math.min(100, heightPercent);
  });

  if (compact) {
    return (
      <div className={cn('flex items-center gap-3', className)}>
        <audio ref={audioRef} src={post.audio_url} preload="metadata" />
        <button
          onClick={handlePlayPause}
          className={cn(
            'flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all',
            isPlaying
              ? 'bg-[#25D366] text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-[#25D366]/20'
          )}
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : isPlaying ? (
            <Pause size={16} />
          ) : (
            <Play size={16} className="ml-0.5" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 h-8">
            {waveformBars.map((h, i) => (
              <div
                key={i}
                className={cn(
                  'flex-1 rounded-full transition-all duration-150',
                  (i / waveformBars.length) * 100 <= progress
                    ? 'bg-[#25D366]'
                    : 'bg-gray-200 dark:bg-gray-700'
                )}
                style={{
                  height: `${h}%`,
                  transform: isPlaying && (i / waveformBars.length) * 100 <= progress
                    ? `scaleY(${0.8 + Math.sin(Date.now() * 0.01 + i) * 0.2})`
                    : 'scaleY(1)',
                }}
              />
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={localDuration || 1}
            value={localTime}
            onChange={handleSeek}
            className="sr-only"
          />
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0 font-mono">
          {isPlaying ? formatDuration(localTime) : formatDuration(localDuration)}
        </span>
      </div>
    );
  }

  return (
    <div className={cn('rounded-2xl bg-gradient-to-br from-[#075E54] to-[#128C7E] p-4 text-white', className)}>
      <audio ref={audioRef} src={post.audio_url} preload="metadata" />

      {/* Waveform */}
      <div className="flex items-end gap-[2px] h-12 mb-3 relative overflow-hidden rounded-lg">
        {waveformBars.map((h, i) => (
          <div
            key={i}
            className={cn(
              'flex-1 rounded-full transition-all',
              (i / waveformBars.length) * 100 <= progress
                ? 'bg-[#25D366]'
                : 'bg-white/30'
            )}
            style={{
              height: `${h}%`,
              animation: isPlaying && (i / waveformBars.length) * 100 <= progress
                ? `wave ${0.5 + (i % 5) * 0.1}s ease-in-out infinite alternate`
                : 'none',
            }}
          />
        ))}
      </div>

      {/* Progress bar */}
      <div className="relative mb-3">
        <input
          type="range"
          min={0}
          max={localDuration || 1}
          value={localTime}
          onChange={handleSeek}
          className="w-full h-1.5 appearance-none bg-white/30 rounded-full cursor-pointer audio-progress"
          style={{
            background: `linear-gradient(to right, #25D366 ${progress}%, rgba(255,255,255,0.3) ${progress}%)`,
          }}
        />
      </div>

      {/* Time */}
      <div className="flex items-center justify-between text-xs text-white/70 mb-3 font-mono">
        <span>{formatDuration(localTime)}</span>
        <span>{formatDuration(localDuration)}</span>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="relative">
          <button
            onClick={() => setShowVolume(!showVolume)}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          {showVolume && (
            <div className="absolute bottom-full left-0 mb-2 bg-white dark:bg-gray-800 rounded-xl shadow-xl p-3 w-32">
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : localVolume}
                onChange={handleVolumeChange}
                className="w-full audio-progress"
                style={{
                  background: `linear-gradient(to right, #25D366 ${(isMuted ? 0 : localVolume) * 100}%, #e5e7eb ${(isMuted ? 0 : localVolume) * 100}%)`,
                }}
              />
            </div>
          )}
        </div>

        <button
          onClick={handlePlayPause}
          className={cn(
            'w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg',
            'bg-[#25D366] hover:bg-[#1db954] active:scale-95'
          )}
        >
          {isLoading ? (
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : isPlaying ? (
            <Pause size={24} />
          ) : (
            <Play size={24} className="ml-1" />
          )}
        </button>

        <button
          onClick={toggleMute}
          className="p-2 rounded-full hover:bg-white/10 transition-colors opacity-0 pointer-events-none"
        >
          <Volume2 size={18} />
        </button>
      </div>
    </div>
  );
};
