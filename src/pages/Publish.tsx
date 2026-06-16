import React, { useState, useRef, useEffect } from 'react';
import { Upload, Mic, Square, Play, Pause, Check, X, MicOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Layout } from '../components/layout/Layout';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { CATEGORIES } from '../lib/utils';
import { AudioPost, Category, Visibility } from '../types';
import { formatDuration, cn } from '../lib/utils';

export const Publish: React.FC = () => {
  const { user, addPost } = useStore();
  const navigate = useNavigate();

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState<Category>('Pensamentos');
  const [visibilidade, setVisibilidade] = useState<Visibility>('publico');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [audioDuration, setAudioDuration] = useState(0);
  const [mode, setMode] = useState<'upload' | 'record'>('upload');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [_recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, []);

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('audio/')) {
      setErrors({ audio: 'Por favor, selecione um arquivo de áudio (MP3, WAV, OGG)' });
      return;
    }
    const url = URL.createObjectURL(file);
    setAudioFile(file);
    setAudioUrl(url);
    setRecordedBlob(null);

    const audio = new Audio(url);
    audio.addEventListener('loadedmetadata', () => {
      setAudioDuration(Math.floor(audio.duration));
    });
    setErrors({});
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedBlob(blob);
        setAudioUrl(url);
        setAudioDuration(recordingTime);
        setAudioFile(null);
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch {
      setErrors({ audio: 'Não foi possível acessar o microfone. Verifique as permissões.' });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const togglePreview = () => {
    const audio = previewAudioRef.current;
    if (!audio) return;
    if (isPreviewPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPreviewPlaying(!isPreviewPlaying);
  };

  const clearAudio = () => {
    setAudioFile(null);
    setAudioUrl('');
    setRecordedBlob(null);
    setAudioDuration(0);
    setIsPreviewPlaying(false);
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!titulo.trim()) newErrors.titulo = 'Título obrigatório';
    if (!audioUrl) newErrors.audio = 'Selecione ou grave um áudio';
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));

    const newPost: AudioPost = {
      id: `post-${Date.now()}`,
      titulo: titulo.trim(),
      descricao: descricao.trim() || undefined,
      categoria,
      audio_url: audioUrl || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
      duracao: audioDuration || 180,
      visibilidade,
      user_id: user!.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user: user!,
      likes_count: 0,
      comments_count: 0,
      is_liked: false,
    };

    addPost(newPost);
    setLoading(false);
    navigate('/');
  };

  return (
    <Layout>
      <div className="p-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
          <div className="p-5 border-b border-gray-100 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Nova publicação</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Compartilhe sua voz com o mundo 🎙️
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-5">
            {/* Audio Source Toggle */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Áudio
              </label>
              <div className="flex gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => { setMode('upload'); clearAudio(); }}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all',
                    mode === 'upload'
                      ? 'border-[#25D366] bg-[#25D366]/10 text-[#25D366]'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'
                  )}
                >
                  <Upload size={18} />
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('record'); clearAudio(); }}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all',
                    mode === 'record'
                      ? 'border-[#25D366] bg-[#25D366]/10 text-[#25D366]'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'
                  )}
                >
                  <Mic size={18} />
                  Gravar
                </button>
              </div>

              {/* Upload Mode */}
              {mode === 'upload' && (
                <div>
                  {!audioUrl ? (
                    <div
                      className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-8 text-center cursor-pointer hover:border-[#25D366] hover:bg-[#25D366]/5 transition-all"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files[0];
                        if (file) handleFileUpload(file);
                      }}
                    >
                      <Upload size={36} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Arraste um arquivo ou clique para selecionar
                      </p>
                      <p className="text-xs text-gray-400 mt-1">MP3, WAV, OGG · Máx. 50MB</p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(file);
                        }}
                      />
                    </div>
                  ) : (
                    <AudioPreview
                      url={audioUrl}
                      duration={audioDuration}
                      name={audioFile?.name || 'áudio-gravado.webm'}
                      isPlaying={isPreviewPlaying}
                      onTogglePlay={togglePreview}
                      onClear={clearAudio}
                      audioRef={previewAudioRef}
                    />
                  )}
                </div>
              )}

              {/* Record Mode */}
              {mode === 'record' && (
                <div>
                  {!audioUrl ? (
                    <div className="rounded-2xl bg-gradient-to-br from-[#075E54] to-[#128C7E] p-8 text-center">
                      {isRecording ? (
                        <>
                          <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center mx-auto mb-4 animate-pulse ring-4 ring-red-300">
                            <Mic size={28} className="text-white" />
                          </div>
                          <p className="text-white text-2xl font-mono font-bold mb-2">
                            {formatDuration(recordingTime)}
                          </p>
                          <p className="text-white/70 text-sm mb-6">Gravando...</p>
                          <div className="flex justify-center gap-3">
                            <button
                              type="button"
                              onClick={stopRecording}
                              className="w-14 h-14 rounded-full bg-white flex items-center justify-center hover:bg-gray-100 transition-colors"
                            >
                              <Square size={20} className="text-red-500 fill-red-500" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-4">
                            <MicOff size={28} className="text-white/70" />
                          </div>
                          <p className="text-white/70 text-sm mb-6">
                            Clique para iniciar a gravação
                          </p>
                          <button
                            type="button"
                            onClick={startRecording}
                            className="w-16 h-16 rounded-full bg-[#25D366] hover:bg-[#1db954] flex items-center justify-center mx-auto transition-all active:scale-95 shadow-lg"
                          >
                            <Mic size={28} className="text-white" />
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <AudioPreview
                      url={audioUrl}
                      duration={audioDuration}
                      name="Gravação"
                      isPlaying={isPreviewPlaying}
                      onTogglePlay={togglePreview}
                      onClear={clearAudio}
                      audioRef={previewAudioRef}
                    />
                  )}
                </div>
              )}

              {errors.audio && (
                <p className="mt-1.5 text-xs text-red-500">{errors.audio}</p>
              )}
            </div>

            <Input
              label="Título *"
              placeholder="Do que se trata esse áudio?"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={100}
              error={errors.titulo}
            />
            <div className="flex justify-end">
              <span className="text-xs text-gray-400">{titulo.length}/100</span>
            </div>

            <Textarea
              label="Descrição (opcional)"
              placeholder="Conte um pouco mais sobre o que você está compartilhando..."
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              maxLength={500}
              rows={3}
            />

            <Select
              label="Categoria *"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as Category)}
              options={CATEGORIES.map((c) => ({ value: c, label: c }))}
            />

            <Select
              label="Visibilidade"
              value={visibilidade}
              onChange={(e) => setVisibilidade(e.target.value as Visibility)}
              options={[
                { value: 'publico', label: '🌍 Público - Todos podem ouvir' },
                { value: 'apenas_seguidores', label: '🔒 Apenas seguidores' },
              ]}
            />

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              <Check size={20} />
              Publicar áudio
            </Button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

interface AudioPreviewProps {
  url: string;
  duration: number;
  name: string;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onClear: () => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

const AudioPreview: React.FC<AudioPreviewProps> = ({
  url,
  duration,
  name,
  isPlaying,
  onTogglePlay,
  onClear,
  audioRef,
}) => {
  return (
    <div className="flex items-center gap-3 p-3 bg-[#ECE5DD] dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
      <audio ref={audioRef} src={url} onEnded={() => {}} />
      <button
        type="button"
        onClick={onTogglePlay}
        className="w-10 h-10 bg-[#25D366] rounded-full flex items-center justify-center flex-shrink-0"
      >
        {isPlaying ? (
          <Pause size={18} className="text-white" />
        ) : (
          <Play size={18} className="text-white ml-0.5" />
        )}
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{name}</p>
        <p className="text-xs text-gray-500">{formatDuration(duration)}</p>
      </div>
      <button
        type="button"
        onClick={onClear}
        className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
      >
        <X size={18} />
      </button>
    </div>
  );
};
