import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Layout } from '../components/layout/Layout';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { supabase, POSTS_BUCKET } from '../lib/supabase';
import { Visibility } from '../types';
import { cn } from '../lib/utils';

export const MediaPublish: React.FC = () => {
  const { user } = useStore();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('publico');
  const [file, setFile] = useState<File | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | ''>('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validate = () => {
    const result: Record<string, string> = {};
    if (!title.trim()) result.title = 'Título obrigatório';
    if (!file) result.file = 'Selecione um arquivo de imagem ou vídeo';
    return result;
  };

  const handleFileChange = (selectedFile: File | null) => {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith('image/') && !selectedFile.type.startsWith('video/')) {
      setErrors({ file: 'Apenas imagens ou vídeos são aceitos' });
      return;
    }

    const type = selectedFile.type.startsWith('image/') ? 'image' : 'video';
    setFile(selectedFile);
    setMediaType(type);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    if (!user || !file || !mediaType) return;

    setLoading(true);
    try {
      const fileName = `${user.id}/${Date.now()}_${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(POSTS_BUCKET)
        .upload(fileName, file, { cacheControl: '3600', upsert: false });

      if (uploadError || !uploadData) {
        setErrors({ file: uploadError?.message || 'Falha no upload' });
        setLoading(false);
        return;
      }

      const publicData = supabase.storage.from(POSTS_BUCKET).getPublicUrl(uploadData.path).data;
      if (!publicData?.publicUrl) {
        setErrors({ file: 'Não foi possível obter URL pública' });
        setLoading(false);
        return;
      }

      const publicUrl = publicData.publicUrl;

      const { error: insertError } = await supabase.from('posts').insert({
        user_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        media_url: publicUrl,
        media_type: mediaType,
        visibility,
      });

      if (insertError) {
        setErrors({ file: insertError.message });
        setLoading(false);
        return;
      }

      navigate('/');
    } catch (error) {
      setErrors({ file: 'Erro ao salvar o post' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="p-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
          <div className="p-5 border-b border-gray-100 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Publicar imagem ou vídeo</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Faça upload para o bucket <strong>posts</strong> e salve a URL no banco.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-5">
            <Input
              label="Título *"
              placeholder="Título do post"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
            />

            <Textarea
              label="Descrição"
              placeholder="Opcional: descreva o conteúdo"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Arquivo *</label>
              <div
                className={cn(
                  'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all',
                  errors.file ? 'border-red-300 bg-red-50 dark:border-red-700 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-950'
                )}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files[0];
                  if (dropped) handleFileChange(dropped);
                }}
              >
                <Upload size={36} className="mx-auto text-gray-400 dark:text-gray-500 mb-3" />
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Clique ou arraste uma imagem / vídeo
                </p>
                <p className="text-xs text-gray-400 mt-1">JPEG, PNG, MP4, MOV, WEBM</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => {
                    const selected = e.target.files?.[0] || null;
                    handleFileChange(selected);
                  }}
                />
              </div>
              {errors.file && <p className="mt-2 text-xs text-red-500">{errors.file}</p>}
            </div>

            {previewUrl && (
              <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                {mediaType === 'image' ? (
                  <img src={previewUrl} alt="Preview" className="w-full object-contain" />
                ) : (
                  <video controls src={previewUrl} className="w-full max-h-[480px] bg-black" />
                )}
              </div>
            )}

            <Select
              label="Visibilidade"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as Visibility)}
              options={[
                { value: 'publico', label: 'Público' },
                { value: 'apenas_seguidores', label: 'Apenas seguidores' },
              ]}
            />

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              <span className="inline-flex items-center gap-2">
                <Upload size={18} />
                Publicar mídia
              </span>
            </Button>
          </form>
        </div>
      </div>
    </Layout>
  );
};
