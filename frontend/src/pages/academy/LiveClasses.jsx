import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Plus,
  Calendar,
  Clock,
  Video,
  Radio,
  PlayCircle,
  ChevronRight,
  Download,
  User,
} from 'lucide-react';
import { api } from '@/lib/api';
import { StatusPill, CategoryPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { colorFor } from '@/lib/colors';
import { localizedCourseName } from '@/lib/course';

const SECTIONS = [
  { key: 'upcoming', status: 'Scheduled', icon: Calendar, accent: 'var(--accent-blue)' },
  { key: 'liveNow', status: 'Live', icon: Radio, accent: 'var(--brand-sage)', highlight: true },
  { key: 'past', status: 'Completed', icon: PlayCircle, accent: 'var(--accent-purple)' },
];

function LiveClassRow({ cls, t, i18n, onStartClass, starting }) {
  const cc = colorFor(cls.color);
  const SectionIcon = cls.status === 'Live' ? Radio : cls.status === 'Completed' ? PlayCircle : Calendar;

  return (
    <div className="card-soft p-4 flex flex-col lg:flex-row lg:items-center gap-4">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${cc.soft}80`, color: cc.accent }}
      >
        <SectionIcon size={20} />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-sm mb-1">{cls.title}</h3>
        {cls.teacher && (
          <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)] mb-2">
            <User size={12} />
            {cls.teacher.name}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {cls.community && <CategoryPill label={cls.community.name} color={cls.community.color} />}
          {cls.course && (
            <CategoryPill
              label={localizedCourseName(cls.course, i18n.language)}
              color={cls.course.color || 'blue'}
            />
          )}
          {cls.chapter && (
            <span className="pill bg-[var(--accent-orange-tint)] text-[var(--accent-orange)] text-xs">
              {cls.chapter.name}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-end xl:items-center gap-3 shrink-0">
        <div className="text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-1.5 mb-1">
            <Clock size={12} />
            {cls.date} | {cls.start} – {cls.end} {cls.tz}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <StatusPill status={cls.status} className="!text-[10px]" />
            {cls.status === 'Live' && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--brand-sage)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-sage)] animate-pulse" />
                {t('live.liveNow')}
              </span>
            )}
            {cls.recording_available && (
              <span className="text-[10px] text-[var(--ink-soft)]">{t('live.recordingAvailable')}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {cls.status === 'Live' && (
            <button
              type="button"
              className="btn-primary !text-xs !py-2 !px-3"
              disabled={starting}
              onClick={() => onStartClass(cls)}
            >
              <Video size={12} /> {t('live.startClass')}
            </button>
          )}
          <Link
            to={`/academy/live/${cls.id}`}
            className="btn-outline-soft !text-xs !py-2 !px-3 whitespace-nowrap"
          >
            {t('live.openDetail')} <ChevronRight size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LiveClassesPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const navigate = useNavigate();
  const { data: classes = [] } = useSWR('live-classes', api.liveClasses, { refreshInterval: 30000 });
  const { data: communities = [] } = useSWR('communities', api.communities);

  const [tab, setTab] = useState('all');
  const [communityFilter, setCommunityFilter] = useState('');
  const [startingId, setStartingId] = useState(null);

  const filtered = useMemo(() => {
    return classes.filter((c) => {
      if (communityFilter && c.community_id !== communityFilter) return false;
      if (tab === 'upcoming') return c.status === 'Scheduled';
      if (tab === 'liveNow') return c.status === 'Live';
      if (tab === 'past') return c.status === 'Completed';
      return true;
    });
  }, [classes, communityFilter, tab]);

  const grouped = useMemo(() => {
    const map = {
      upcoming: filtered.filter((c) => c.status === 'Scheduled'),
      liveNow: filtered.filter((c) => c.status === 'Live'),
      past: filtered.filter((c) => c.status === 'Completed'),
    };
    if (tab !== 'all') {
      return { [tab]: map[tab] || [] };
    }
    return map;
  }, [filtered, tab]);

  const handleStartClass = async (cls) => {
    if (cls.status === 'Live' && cls.meeting_link) {
      window.open(cls.meeting_link, '_blank', 'noopener,noreferrer');
      return;
    }
    setStartingId(cls.id);
    try {
      await api.updateLiveClassStatus(cls.id, 'Live');
      await mutate('live-classes');
      toast.success(t('live.classStarted'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setStartingId(null);
    }
  };

  const handleExport = () => toast.success(t('live.exported'));

  const TABS = [
    { key: 'all', label: t('live.all') },
    { key: 'upcoming', label: t('live.upcoming') },
    { key: 'liveNow', label: t('live.liveNow') },
    { key: 'past', label: t('live.past') },
  ];

  return (
    <div className={isMobile ? 'px-4 py-5 pb-8' : 'p-8 max-w-[1200px] mx-auto'} data-testid="live-classes-page">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className={isMobile ? 'text-xl font-bold' : 'text-3xl font-bold mb-1'}>{t('live.title')}</h1>
          <p className={isMobile ? 'text-xs text-[var(--ink-muted)]' : 'text-[var(--ink-muted)]'}>
            {t('live.subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!isMobile && (
            <button type="button" className="btn-outline-soft !text-xs" onClick={handleExport}>
              <Download size={14} /> {t('common.export')}
            </button>
          )}
          <button type="button" className="btn-primary !text-xs" onClick={() => navigate('/academy/live/new')}>
            <Plus size={14} /> {t('live.schedule')}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 border-b border-[var(--outline)]/40">
        <div className="flex overflow-x-auto scrollbar-hide">
          {TABS.map((tb) => (
            <button
              key={tb.key}
              type="button"
              onClick={() => setTab(tb.key)}
              className={`px-5 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                tab === tb.key
                  ? 'text-[var(--brand-pink)] border-[var(--brand-pink)]'
                  : 'text-[var(--ink-muted)] border-transparent'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>
        {!isMobile && (
          <div className="flex items-center gap-2 pb-3 lg:pb-0">
            <select className="input-field !w-auto !py-2 !text-xs" defaultValue="may">
              <option value="may">May 20 – May 26, 2024</option>
            </select>
            <select
              className="input-field !w-auto !py-2 !text-xs"
              value={communityFilter}
              onChange={(e) => setCommunityFilter(e.target.value)}
            >
              <option value="">{t('live.allCommunities')}</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="space-y-8">
        {SECTIONS.filter((s) => grouped[s.key]?.length || tab === s.key || tab === 'all').map((section) => {
          const items = grouped[section.key] || [];
          if (!items.length) return null;
          const SectionIcon = section.icon;

          return (
            <FadeIn key={section.key}>
              <div
                className={
                  section.highlight
                    ? 'rounded-2xl border-2 border-[var(--brand-sage-soft)] bg-[var(--brand-sage-tint)]/30 p-4 space-y-3'
                    : 'space-y-3'
                }
              >
                <h2 className="text-sm font-bold flex items-center gap-2" style={{ color: section.accent }}>
                  <SectionIcon size={16} />
                  {t(`live.${section.key}`)} ({items.length})
                </h2>
                {items.map((cls) => (
                  <LiveClassRow
                    key={cls.id}
                    cls={cls}
                    t={t}
                    i18n={i18n}
                    onStartClass={handleStartClass}
                    starting={startingId === cls.id}
                  />
                ))}
              </div>
            </FadeIn>
          );
        })}

        {!filtered.length && (
          <div className="card-soft p-8 text-center text-sm text-[var(--ink-muted)]">{t('live.noClasses')}</div>
        )}
      </div>
    </div>
  );
}
