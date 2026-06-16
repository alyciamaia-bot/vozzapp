import React, { useState } from 'react';
import { Mail, ArrowLeft, CheckCircle, Mic } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#075E54] via-[#128C7E] to-[#25D366] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl">
            <Mic size={32} className="text-[#25D366]" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">VozZap</h1>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 shadow-2xl">
          {sent ? (
            <div className="text-center">
              <CheckCircle size={48} className="mx-auto text-[#25D366] mb-4" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Email enviado!</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Verifique sua caixa de entrada em <strong>{email}</strong> para redefinir sua senha.
              </p>
              <Link to="/login">
                <Button className="w-full">Voltar para o login</Button>
              </Link>
            </div>
          ) : (
            <>
              <Link to="/login" className="flex items-center gap-1 text-sm text-gray-500 hover:text-[#25D366] transition-colors mb-5">
                <ArrowLeft size={16} />
                Voltar
              </Link>

              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Esqueci minha senha</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
                Digite seu email e enviaremos um link para redefinir sua senha.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  type="email"
                  label="Email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={<Mail size={18} />}
                  required
                />
                <Button type="submit" className="w-full" size="lg" loading={loading}>
                  Enviar link de recuperação
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
