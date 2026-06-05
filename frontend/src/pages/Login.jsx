import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { MasFullLogo, MasWordmark } from '@/components/shared/Logo';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [show, setShow] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    await login(identifier || 'admin@markazalsalam.com', password || 'password');
    navigate('/app-selector');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[var(--surface)]">
      {/* Decorative curves left rail (desktop) */}
      <div className="hidden lg:block absolute top-0 bottom-0 left-0 w-40 pointer-events-none">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 0.85 }} transition={{ duration: 0.8, delay: 0.1 }}
          className="curve-shape" style={{ width: 180, height: 240, top: '6%', left: -90, background: '#DAECB8' }} />
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 0.75 }} transition={{ duration: 0.8, delay: 0.25 }}
          className="curve-shape" style={{ width: 200, height: 260, top: '26%', left: -110, background: '#FAD8DF' }} />
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 0.65 }} transition={{ duration: 0.8, delay: 0.4 }}
          className="curve-shape" style={{ width: 220, height: 280, top: '48%', left: -130, background: '#DCEEF8' }} />
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 0.7 }} transition={{ duration: 0.8, delay: 0.55 }}
          className="curve-shape" style={{ width: 200, height: 260, top: '70%', left: -110, background: '#F8DAC0' }} />
      </div>

      {/* Right illustration on desktop */}
      <div className="hidden lg:flex absolute top-0 right-0 bottom-0 w-[42%] items-center justify-center pointer-events-none">
        <motion.svg initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9 }}
          viewBox="0 0 460 360" className="w-[78%] h-auto">
          <defs>
            <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#FCEFF2"/>
              <stop offset="100%" stopColor="#DCEEF8"/>
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="460" height="360" rx="32" fill="url(#sky)"/>
          {/* Mosque silhouette */}
          <g opacity="0.9">
            <rect x="90" y="200" width="280" height="120" rx="6" fill="#F8DAC0" opacity="0.6"/>
            <path d="M230 110 q-40 0 -40 60 v30 h80 v-30 q0 -60 -40 -60z" fill="#FAD8DF"/>
            <rect x="220" y="60" width="20" height="60" fill="#E63B6A" opacity="0.8"/>
            <circle cx="230" cy="55" r="8" fill="#E63B6A"/>
            <rect x="135" y="220" width="40" height="100" rx="20" fill="#DAECB8"/>
            <rect x="285" y="220" width="40" height="100" rx="20" fill="#DAECB8"/>
            <path d="M70 220 q30 -30 60 0 v100 h-60z" fill="#DCEEF8"/>
            <path d="M330 220 q30 -30 60 0 v100 h-60z" fill="#DCEEF8"/>
            {/* Foliage */}
            <ellipse cx="60" cy="290" rx="30" ry="18" fill="#54643B" opacity="0.55"/>
            <ellipse cx="400" cy="295" rx="32" ry="20" fill="#54643B" opacity="0.55"/>
          </g>
        </motion.svg>
      </div>

      {/* Language toggle top-right */}
      <div className="absolute top-5 right-5 z-20">
        <LanguageToggle />
      </div>

      {/* Login card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 0.9, 0.3, 1] }}
        className="relative z-10 w-full max-w-md mx-6 lg:mx-0 lg:ml-[18%] xl:ml-[22%] bg-white lg:bg-transparent rounded-3xl lg:rounded-none shadow-xl lg:shadow-none p-8 lg:p-0 backdrop-blur"
        data-testid="login-card"
      >
        {/* Logo block */}
        <div className="flex flex-col items-center lg:items-start mb-8">
          <MasFullLogo height={84} />
          <div className="mt-2"><MasWordmark /></div>
        </div>

        <h2 className="font-display text-3xl tracking-[0.18em] uppercase text-[var(--ink)] mb-1" data-testid="login-title">{t('login.title')}</h2>
        <p className="text-[var(--ink-muted)] text-sm mb-6">{t('login.subtitle')}</p>

        <form onSubmit={onSubmit} className="space-y-4" data-testid="login-form">
          <div className="relative">
            <User size={18} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]" />
            <input
              data-testid="login-identifier"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={t('login.phoneOrEmail')}
              className="input-field ltr:pl-10 rtl:pr-10"
            />
          </div>
          <div className="relative">
            <Lock size={18} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]" />
            <input
              data-testid="login-password"
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('login.password')}
              className="input-field ltr:pl-10 ltr:pr-10 rtl:pr-10 rtl:pl-10"
            />
            <button type="button" onClick={() => setShow(s => !s)} className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)]">
              {show ? <EyeOff size={18}/> : <Eye size={18}/>}
            </button>
          </div>
          <button type="submit" data-testid="login-submit" className="btn-primary w-full mt-2">{t('login.login')}</button>
        </form>

        <div className="mt-6 text-center">
          <a href="#" className="text-[var(--brand-pink)] text-sm border-b border-dotted border-[var(--brand-pink)] pb-0.5">
            {t('common.needHelp')}
          </a>
        </div>
      </motion.div>
    </div>
  );
}
