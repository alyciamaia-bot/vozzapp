import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, Mic, AtSign } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const Register: React.FC = () => {
  const { register } = useStore();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    username: '',
    displayName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.displayName) newErrors.displayName = 'Nome obrigatório';
    if (!formData.username) newErrors.username = 'Nome de usuário obrigatório';
    if (formData.username && !/^[a-z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Apenas letras minúsculas, números e _';
    }
    if (!formData.email) newErrors.email = 'Email obrigatório';
    if (!formData.password) newErrors.password = 'Senha obrigatória';
    if (formData.password.length < 6) newErrors.password = 'Mínimo 6 caracteres';
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'As senhas não coincidem';
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setLoading(true);
    const success = await register(
      formData.email,
      formData.password,
      formData.username,
      formData.displayName
    );
    setLoading(false);
    if (success) navigate('/');
  };

  const updateField = (field: string, value: string) => {
    const sanitizedValue = field === 'username'
      ? value.toLowerCase().replace(/[^a-z0-9_]/g, '')
      : value;

    setFormData((prev) => ({ ...prev, [field]: sanitizedValue }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#075E54] via-[#128C7E] to-[#25D366] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl">
            <Mic size={32} className="text-[#25D366]" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">VozZap</h1>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-2xl">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-5">Criar sua conta</h2>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="Nome completo"
              placeholder="Seu nome"
              value={formData.displayName}
              onChange={(e) => updateField('displayName', e.target.value)}
              icon={<User size={18} />}
              error={errors.displayName}
            />

            <div>
              <Input
                label="Nome de usuário"
                placeholder="seunome"
                value={formData.username}
                onChange={(e) => updateField('username', e.target.value.toLowerCase())}
                icon={<AtSign size={18} />}
                error={errors.username}
              />
              <p className="text-xs text-gray-400 mt-1">Apenas letras minúsculas, números e _</p>
            </div>

            <Input
              type="email"
              label="Email"
              placeholder="seu@email.com"
              value={formData.email}
              onChange={(e) => updateField('email', e.target.value)}
              icon={<Mail size={18} />}
              error={errors.email}
            />

            <Input
              type={showPassword ? 'text' : 'password'}
              label="Senha"
              placeholder="Mínimo 6 caracteres"
              value={formData.password}
              onChange={(e) => updateField('password', e.target.value)}
              icon={<Lock size={18} />}
              iconRight={
                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              }
              error={errors.password}
            />

            <Input
              type={showPassword ? 'text' : 'password'}
              label="Confirmar senha"
              placeholder="Repita a senha"
              value={formData.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              icon={<Lock size={18} />}
              error={errors.confirmPassword}
            />

            <Button type="submit" className="w-full mt-2" size="lg" loading={loading}>
              Criar conta
            </Button>
          </form>

          <div className="mt-5 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Já tem conta?{' '}
              <Link to="/login" className="text-[#25D366] font-semibold hover:underline">
                Entrar
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
