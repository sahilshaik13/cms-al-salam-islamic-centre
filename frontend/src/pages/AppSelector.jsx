import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GraduationCap, MonitorSmartphone, Smartphone, ArrowRight, Lock, ChevronDown } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { MasMark, MasWordmark } from '@/components/shared/Logo';
import { motion } from 'framer-motion';

const Card = ({ active, color, icon: Icon, title, desc, cta, onClick, testid }) => (
  <motion.div
    whileHover={active ? { y: -4 } : {}}
    transition={{ duration: 0.25 }}
    data-testid={testid}
    className={`rounded-3xl p-6 flex flex-col items-center text-center bg-white border-2 ${active ? 'border-[var(--brand-pink)]/40' : 'border-[var(--outline)]/40'} shadow-sm relative overflow-hidden ${active ? '' : 'opacity-90'}`}
  >
    <div className={`w-full h-44 mb-6 rounded-2xl flex items-end justify-center p-4 ${active ? 'swatch-pink' : 'bg-[var(--surface-container-low)]'}`}>
      <svg viewBox="0 0 200 120" className="w-full max-w-[200px]">
        {active ? (
          <>
            <circle cx="60" cy="50" r="36" fill="#FAD8DF" opacity="0.6"/>
            <path d="M80 120V60C80 49 89 40 100 40s20 9 20 20v60H80z" fill="#DAECB8" opacity="0.7"/>
            <rect x="90" y="80" width="20" height="40" rx="6" fill="#54643B" opacity="0.4"/>
            <circle cx="35" cy="95" r="10" fill="#54643B" opacity="0.35"/>
            <circle cx="170" cy="100" r="8" fill="#54643B" opacity="0.35"/>
          </>
        ) : (
          <>
            <rect x="40" y="30" width="120" height="80" rx="8" fill="#E5E7EB"/>
            <rect x="50" y="40" width="100" height="60" rx="4" fill="#F3F4F6"/>
            <rect x="60" y="50" width="80" height="10" rx="2" fill="#D1D5DB"/>
            <rect x="60" y="70" width="40" height="20" rx="2" fill="#D1D5DB"/>
            <rect x="110" y="70" width="30" height="20" rx="2" fill="#D1D5DB"/>
          </>
        )}
      </svg>
    </div>
    <div className={`w-14 h-14 rounded-full flex items-center justify-center -mt-12 mb-3 relative z-10 border-4 border-white ${active ? 'bg-[var(--brand-pink-soft)] text-[var(--brand-pink)]' : 'bg-[var(--surface-container)] text-[var(--ink-soft)]'}`}>
      <Icon size={22} />
    </div>
    <h2 className="text-xl font-bold mb-2 text-[var(--ink)]">{title}</h2>
    <p className="text-sm text-[var(--ink-muted)] mb-6 flex-grow">{desc}</p>
    {active ? (
      <button onClick={onClick} className="btn-primary w-full" data-testid="selector-open-academy">
        {cta} <ArrowRight size={16}/>
      </button>
    ) : (
      <button disabled className="inline-flex items-center justify-center gap-2 w-full rounded-full py-3 px-6 font-medium text-sm bg-[var(--surface-container)] text-[var(--ink-soft)] cursor-not-allowed">
        <Lock size={14}/> {cta}
      </button>
    )}
  </motion.div>
);

export default function AppSelectorPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[var(--surface)] relative overflow-hidden">
      {/* Decorative blur blobs */}
      <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-[var(--brand-sage-soft)] opacity-30 blur-3xl"/>
      <div className="absolute -bottom-32 -right-20 w-[34rem] h-[34rem] rounded-full bg-[var(--brand-pink-soft)] opacity-25 blur-3xl"/>

      <header className="relative z-10 flex items-center justify-between px-6 lg:px-10 py-5">
        <div className="flex items-center gap-3">
          <MasMark size={36} />
          <MasWordmark />
        </div>
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[var(--outline)]/40">
            <div className="w-7 h-7 rounded-full bg-[var(--brand-sage-soft)] text-[var(--brand-sage)] flex items-center justify-center font-bold text-xs">{user?.initials || 'MA'}</div>
            <span className="text-sm font-semibold">{user?.name?.split(' ')[1] || 'Admin'}</span>
            <ChevronDown size={14} className="text-[var(--ink-soft)]"/>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-grow flex flex-col items-center justify-center px-4 py-10 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="text-center mb-12">
          <h1 className="font-display text-3xl md:text-4xl tracking-[0.2em] uppercase text-[var(--ink)] mb-3" data-testid="selector-title">{t('selector.title')}</h1>
          <p className="text-[var(--ink-muted)]">{t('selector.subtitle')}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
          <Card active color="pink" icon={GraduationCap}
                title={t('selector.academy.title')} desc={t('selector.academy.desc')} cta={t('selector.academy.cta')}
                onClick={() => navigate('/academy')} testid="card-academy" />
          <Card color="gray" icon={MonitorSmartphone}
                title={t('selector.website.title')} desc={t('selector.website.desc')} cta={t('selector.website.cta')}
                testid="card-website" />
          <Card color="gray" icon={Smartphone}
                title={t('selector.mobile.title')} desc={t('selector.mobile.desc')} cta={t('selector.mobile.cta')}
                testid="card-mobile" />
        </div>

        <div className="mt-14 flex items-center justify-center gap-4 text-sm text-[var(--ink-soft)]">
          <div className="h-px w-12 bg-[var(--ink-soft)]/30 relative">
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[var(--brand-pink)]/50"/>
          </div>
          <span>{t('selector.footer')}</span>
          <div className="h-px w-12 bg-[var(--ink-soft)]/30 relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[var(--brand-pink)]/50"/>
          </div>
        </div>
      </main>
    </div>
  );
}
