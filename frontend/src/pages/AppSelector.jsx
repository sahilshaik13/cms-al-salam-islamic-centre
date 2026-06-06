import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { GraduationCap, MonitorSmartphone, Smartphone, ArrowRight, Lock, ChevronDown } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { LanguageToggle } from '@/components/shared/LanguageToggle';
import { LoginLogo } from '@/components/login/LoginLogo';
import { motion } from 'framer-motion';

import { APP_SELECTOR_ASSETS } from '@/lib/assets';

const CARD_SHADOW = '0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.01)';

const Card = ({ active, icon: Icon, illustrationSrc, title, desc, cta, onClick, testid }) => (
  <div
    data-testid={testid}
    className={`group flex flex-col items-center text-center bg-white rounded-[1.5rem] p-6 relative overflow-hidden ${
      active ? 'border-2 border-[#c5e1a5]' : 'border border-[#c4c8bc]/30'
    }`}
    style={{ boxShadow: CARD_SHADOW }}
  >
    <div
      className={`w-full h-40 md:h-48 mb-5 md:mb-6 rounded-xl flex items-end justify-center p-4 overflow-hidden ${
        active ? 'bg-[#fdfaf6]' : 'bg-gray-50/80'
      }`}
    >
      <img
        src={illustrationSrc}
        alt=""
        className="h-full w-full max-w-[200px] object-contain object-bottom"
        decoding="async"
      />
    </div>

    <div
      className={`w-14 h-14 rounded-full flex items-center justify-center -mt-12 mb-3 md:mb-4 relative z-10 border-4 border-white ${
        active ? 'bg-[#dcedc8] text-[#558b2f]' : 'bg-[#e5e7eb] text-gray-500'
      }`}
    >
      <Icon size={22} />
    </div>

    <h2 className="text-xl font-bold mb-2 text-[#1a1c18]">{title}</h2>
    <p className="text-sm text-[#74776d] mb-6 md:mb-8 px-2 flex-grow leading-relaxed">{desc}</p>

    {active ? (
      <button
        onClick={onClick}
        data-testid="selector-open-academy"
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg py-3 px-6 font-medium text-sm text-white bg-[var(--brand-pink)] transition-[background-color,color,box-shadow] duration-300 ease-in-out group-hover:bg-[#cce1bc] group-hover:text-[#54643B]"
      >
        {cta} <ArrowRight size={16} />
      </button>
    ) : (
      <button
        disabled
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg py-3 px-6 font-medium text-sm bg-[#f0f2f5] text-[#9ca3af] cursor-not-allowed"
      >
        <Lock size={14} /> {cta}
      </button>
    )}
  </div>
);

export default function AppSelectorPage() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const isAr = i18n.language === 'ar';

  return (
    <div
      dir="ltr"
      lang={isAr ? 'ar' : 'en'}
      className="h-screen flex flex-col overflow-hidden bg-[var(--surface)] text-[#1a1c18]"
      style={{
        backgroundImage: `url(${APP_SELECTOR_ASSETS.background})`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'bottom center',
        backgroundSize: '100% auto',
      }}
    >
      <header className="relative z-10 shrink-0 w-full flex items-center justify-between px-6 md:px-8 py-4 md:py-5">
        <LoginLogo className="max-w-[180px] sm:max-w-[220px]" />
        <div className="flex items-center gap-3 md:gap-4">
          <LanguageToggle />
          <div className="w-10 h-10 rounded-full bg-[var(--brand-pink)]/20 flex items-center justify-center text-sm font-medium">
            {user?.initials || 'AD'}
          </div>
          <div className="flex items-center gap-1 cursor-pointer">
            <span className="text-sm font-medium">{user?.name?.split(' ')[1] || 'Admin'}</span>
            <ChevronDown size={14} className="text-[#74776d]" />
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-4 py-4 md:py-6 w-full max-w-7xl mx-auto overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-6 md:mb-8 shrink-0"
        >
          <h1
            className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-[0.2em] uppercase text-[#1a1c18] mb-2 md:mb-3"
            data-testid="selector-title"
          >
            {t('selector.title')}
          </h1>
          <p className="text-sm md:text-base text-[#74776d]">{t('selector.subtitle')}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full max-w-5xl shrink-0">
          <Card
            active
            icon={GraduationCap}
            illustrationSrc={APP_SELECTOR_ASSETS.academy}
            title={t('selector.academy.title')}
            desc={t('selector.academy.desc')}
            cta={t('selector.academy.cta')}
            onClick={() => navigate('/academy')}
            testid="card-academy"
          />
          <Card
            icon={MonitorSmartphone}
            illustrationSrc={APP_SELECTOR_ASSETS.website}
            title={t('selector.website.title')}
            desc={t('selector.website.desc')}
            cta={t('selector.website.cta')}
            testid="card-website"
          />
          <Card
            icon={Smartphone}
            illustrationSrc={APP_SELECTOR_ASSETS.mobile}
            title={t('selector.mobile.title')}
            desc={t('selector.mobile.desc')}
            cta={t('selector.mobile.cta')}
            testid="card-mobile"
          />
        </div>

        <div className="mt-6 md:mt-8 flex items-center justify-center gap-4 text-sm text-[#74776d] shrink-0 pb-4">
          <div className="h-px w-12 bg-[#74776d]/30 relative">
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[var(--brand-pink)]/50" />
          </div>
          <span>{t('selector.footer')}</span>
          <div className="h-px w-12 bg-[#74776d]/30 relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[var(--brand-pink)]/50" />
          </div>
        </div>
      </main>
    </div>
  );
}
