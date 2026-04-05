import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Icons, IMAGES } from '../constants';
import { apiRequest, ApiUser } from '../lib/api';

interface LoginViewProps {
  onLogin: (user: ApiUser, token: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleQuickFill = (value: string) => {
    setIdentifier(value);
    setPassword('123456');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await apiRequest<{ token: string; user: ApiUser }>('/auth/login', {
        method: 'POST',
        body: {
          identifier,
          password
        }
      }, null);
      onLogin(response.user, response.token);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login gagal';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Decorative Background */}
      <div className="fixed inset-0 overflow-hidden -z-10 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary-fixed opacity-30 blur-3xl"></div>
        <div className="absolute -bottom-48 -left-24 w-[500px] h-[500px] rounded-full bg-secondary-fixed opacity-20 blur-[100px]"></div>
      </div>

      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[1100px] grid md:grid-cols-2 rounded-[2rem] overflow-hidden shadow-[0px_12px_32px_rgba(24,26,46,0.06)] bg-surface-container-lowest"
      >
        {/* Left Side: Visual Branding */}
        <div className="hidden md:flex flex-col justify-between p-12 bg-surface-container-low relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8">
              <Icons.Water className="text-primary w-8 h-8 fill-primary" />
              <h1 className="font-headline font-extrabold text-2xl tracking-tight text-primary">Laundry Flow</h1>
            </div>
            <div className="space-y-4">
              <h2 className="font-headline text-4xl font-bold leading-tight text-on-surface">
                Kendali rapi untuk setiap cucian, <br />
                <span className="text-primary-container">jelas dari masuk sampai diambil.</span>
              </h2>
              <p className="text-on-surface-variant text-lg max-w-md">
                Pusat kendali operasional laundry yang menyatukan layanan, transaksi, dan pelanggan.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-12 bg-white/40 backdrop-blur-md rounded-3xl p-6 flex items-start gap-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <Icons.Reports className="text-primary w-6 h-6" />
            </div>
            <div>
              <span className="block font-headline font-bold text-on-surface">Kinerja Operasional</span>
              <span className="block text-sm text-on-surface-variant">Pantau antrian, proses, dan target harian secara real-time.</span>
            </div>
          </div>

          <div className="absolute bottom-0 right-0 w-3/4 h-1/2 opacity-50">
            <img 
              src={IMAGES.LOGIN_VISUAL} 
              alt="Clean laundry" 
              className="w-full h-full object-cover rounded-tl-[4rem]"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="flex flex-col justify-center p-8 md:p-16 lg:p-20">
          <div className="mb-10">
            <h3 className="font-headline text-3xl font-bold text-on-surface mb-2">Masuk ke Laundry Flow</h3>
            <p className="text-on-surface-variant">Pilih role, lalu masukkan kredensial untuk melanjutkan.</p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-8">
            <button 
              onClick={() => handleQuickFill('owner')}
              className="px-4 py-3 rounded-xl text-sm font-semibold transition-all bg-surface-container-lowest text-primary shadow-sm border border-primary/10"
            >
              Owner
            </button>
            <button 
              onClick={() => handleQuickFill('admin')}
              className="px-4 py-3 rounded-xl text-sm font-semibold transition-all bg-surface-container-low text-on-surface-variant hover:text-on-surface"
            >
              Admin
            </button>
            <button 
              onClick={() => handleQuickFill('karyawan')}
              className="px-4 py-3 rounded-xl text-sm font-semibold transition-all bg-surface-container-low text-on-surface-variant hover:text-on-surface"
            >
              Karyawan
            </button>
            <button 
              onClick={() => handleQuickFill('user')}
              className="px-4 py-3 rounded-xl text-sm font-semibold transition-all bg-surface-container-low text-on-surface-variant hover:text-on-surface"
            >
              Pelanggan
            </button>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-on-surface-variant ml-1" htmlFor="email">Email</label>
              <div className="relative group">
                <Icons.User className="absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant w-5 h-5 group-focus-within:text-primary transition-colors" />
                <input 
                  id="email"
                  type="text" 
                  placeholder="username atau email"
                  className="w-full pl-12 pr-4 py-4 bg-surface-container-low border-none rounded-xl text-on-surface placeholder:text-outline-variant focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="block text-sm font-medium text-on-surface-variant" htmlFor="password">Kata Sandi</label>
                <a href="#" className="text-xs font-semibold text-primary hover:underline">Lupa?</a>
              </div>
              <div className="relative group">
                <Icons.Settings className="absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant w-5 h-5 group-focus-within:text-primary transition-colors" />
                <input 
                  id="password"
                  type="password" 
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-4 bg-surface-container-low border-none rounded-xl text-on-surface placeholder:text-outline-variant focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
            </div>

            {error ? (
              <div className="px-4 py-3 rounded-xl bg-error-container text-on-error-container text-sm font-semibold">
                {error}
              </div>
            ) : null}

            <div className="flex items-center gap-2 ml-1">
              <input type="checkbox" id="remember" className="w-4 h-4 rounded text-primary focus:ring-primary bg-surface-container-low border-none" />
              <label htmlFor="remember" className="text-sm text-on-surface-variant">Ingat saya selama 8 jam</label>
            </div>

            <button 
              type="submit"
              className="w-full py-4 rounded-full primary-gradient text-on-primary font-headline font-bold text-lg shadow-lg hover:shadow-primary/20 hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? 'Masuk...' : 'Masuk'}</span>
              <Icons.Logout className="w-5 h-5 rotate-180" />
            </button>
          </form>

          <div className="mt-10">
            <div className="relative flex items-center mb-8">
              <div className="flex-grow border-t border-outline-variant/30"></div>
              <span className="flex-shrink mx-4 text-xs font-bold tracking-widest text-outline-variant uppercase">Akses SSO</span>
              <div className="flex-grow border-t border-outline-variant/30"></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button className="flex items-center justify-center gap-3 py-3 rounded-xl bg-surface-container-low hover:bg-surface-container-high transition-colors text-sm font-semibold text-on-surface">
                <img src={IMAGES.GOOGLE_SSO} alt="Google" className="w-4 h-4" referrerPolicy="no-referrer" />
                <span>Google</span>
              </button>
              <button className="flex items-center justify-center gap-3 py-3 rounded-xl bg-surface-container-low hover:bg-surface-container-high transition-colors text-sm font-semibold text-on-surface">
                <img src={IMAGES.AZURE_AD} alt="Microsoft" className="w-4 h-4" referrerPolicy="no-referrer" />
                <span>Microsoft</span>
              </button>
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-xs text-on-surface-variant">
              Sistem internal. Akses tanpa izin dilarang.<br />
              © 2024 Laundry Flow. <a href="#" className="underline">Kebijakan Privasi</a>
            </p>
          </div>
        </div>
      </motion.main>
    </div>
  );
};
