import React from 'react';
import { useParams, Link } from 'react-router-dom';
import useSWR from 'swr';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, Calendar, Clock, Video, Users, Play, Save, Link as LinkIcon, Upload } from 'lucide-react';
import { api } from '@/lib/api';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { colorFor } from '@/lib/colors';

export default function LiveClassDetailPage() {
  const { classId } = useParams();
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { data: c } = useSWR(['live', classId], () => api.liveClass(classId));
  if (!c) return <div className="p-4">{t('common.loading')}</div>;
  const cc = colorFor(c.color);

  return (
    <div className={isMobile ? 'pb-6' : 'p-8 max-w-[1200px] mx-auto'} data-testid="live-class-detail">
      <div className={isMobile ? 'px-4 py-3' : 'mb-6'}>
        <Link to="/academy/live" className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-2"><ChevronLeft size={14}/> {t('live.title')}</Link>
        <h1 className="text-2xl font-bold">{c.title}</h1>
        <div className="flex items-center gap-3 mt-2">
          <StatusPill status={c.status} dot/>
          {c.community && <span className="pill pill-pink">{c.community.name}</span>}
        </div>
      </div>

      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${isMobile ? 'px-4' : ''}`}>
        <FadeIn delay={0.1} className="lg:col-span-2 space-y-5">
          <div className="card-soft overflow-hidden">
            <div className="h-48 flex items-center justify-center" style={{ background: cc.soft + '60' }}>
              {c.status === 'Live' ? (
                <button className="w-16 h-16 rounded-full bg-[var(--brand-pink)] flex items-center justify-center text-white shadow-lg"><Play size={24} className="ml-1"/></button>
              ) : (
                <Video size={56} style={{ color: cc.accent }} className="opacity-40"/>
              )}
            </div>
            <div className="p-5">
              <p className="text-sm text-[var(--ink-muted)]">{c.description}</p>
            </div>
          </div>

          <div className="card-soft p-6">
            <h3 className="font-bold mb-4">{t('live.classInfo')}</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><div className="text-[var(--ink-muted)] text-xs mb-1">{t('live.date')}</div><div className="font-medium">{c.date}</div></div>
              <div><div className="text-[var(--ink-muted)] text-xs mb-1">{t('live.timeZone')}</div><div className="font-medium">{c.tz}</div></div>
              <div><div className="text-[var(--ink-muted)] text-xs mb-1">{t('live.startTime')}</div><div className="font-medium">{c.start}</div></div>
              <div><div className="text-[var(--ink-muted)] text-xs mb-1">{t('live.endTime')}</div><div className="font-medium">{c.end}</div></div>
              <div className="col-span-2"><div className="text-[var(--ink-muted)] text-xs mb-1">{t('live.meetingPlatform')}</div><div className="font-medium">{c.platform}</div></div>
              <div className="col-span-2">
                <div className="text-[var(--ink-muted)] text-xs mb-1">{t('live.meetingLink')}</div>
                <div className="flex items-center gap-2 bg-[var(--surface-container-low)] rounded-lg px-3 py-2">
                  <LinkIcon size={13} className="text-[var(--accent-blue)]"/>
                  <input readOnly value={c.meeting_link} className="flex-1 bg-transparent text-sm focus:outline-none truncate"/>
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-1">{t('live.joinHelp')}</p>
              </div>
            </div>
          </div>

          {c.status === 'Completed' && (
            <div className="card-soft p-6">
              <h3 className="font-bold mb-3">{t('live.recording')}</h3>
              <div className="border-2 border-dashed border-[var(--outline)] rounded-xl p-6 flex items-center gap-4 bg-[var(--surface-container-low)]/40">
                <Upload size={20} className="text-[var(--brand-pink)]"/>
                <div className="text-sm">{t('live.chooseFile')}</div>
              </div>
            </div>
          )}
        </FadeIn>

        <FadeIn delay={0.18} className="space-y-5">
          {c.teacher && (
            <div className="card-soft p-6">
              <h3 className="font-bold mb-4">{t('live.teacher')}</h3>
              <div className="flex items-center gap-3">
                <Avatar initials={c.teacher.initials} color={c.teacher.avatar_color}/>
                <div>
                  <div className="font-semibold">{c.teacher.name}</div>
                  <div className="text-xs text-[var(--ink-muted)]">{c.teacher.permission}</div>
                </div>
              </div>
            </div>
          )}
          <div className="card-soft p-6">
            <h3 className="font-bold mb-4">Attached to</h3>
            <div className="space-y-2 text-sm">
              {c.community && <div className="flex justify-between"><span className="text-[var(--ink-muted)]">Community</span><span className="font-medium">{c.community.name}</span></div>}
              {c.course && <div className="flex justify-between"><span className="text-[var(--ink-muted)]">Course</span><span className="font-medium">{c.course.name}</span></div>}
              {c.chapter && <div className="flex justify-between"><span className="text-[var(--ink-muted)]">Chapter</span><span className="font-medium">{c.chapter.name}</span></div>}
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-4">{t('live.enrolledHint')}</p>
          </div>
          <div className="flex gap-2">
            <button className="btn-outline-soft flex-1 !text-[var(--brand-pink)]">{t('live.cancelClass')}</button>
            <button className="btn-primary flex-1"><Save size={13}/> {t('live.saveClass')}</button>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
