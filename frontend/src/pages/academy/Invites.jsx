import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { Mail, ChevronDown, Users, BookOpen, Calendar, User, Send, Info, Link as LinkIcon, MoreHorizontal, X } from 'lucide-react';
import { api } from '@/lib/api';
import { PeopleTabs } from '@/components/shared/PeopleTabs';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { colorFor } from '@/lib/colors';

const InviteForm = ({ type = 'student', communities = [] }) => {
  const { t } = useTranslation();
  const [target, setTarget] = useState('community');
  const [community, setCommunity] = useState(communities[0]?.name || '');
  return (
    <form className="space-y-5">
      <div>
        <label className="block text-sm font-semibold mb-1">{t('invites.target')}</label>
        <div className="relative">
          <select value={target} onChange={e => setTarget(e.target.value)} className="input-field appearance-none pr-10">
            <option value="community">{t('invites.community')}</option>
            <option value="course">{t('invites.course')}</option>
          </select>
          <ChevronDown size={14} className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)] pointer-events-none"/>
        </div>
        <p className="text-xs text-[var(--ink-muted)] mt-1">{t('invites.targetHelp')}</p>
      </div>
      <div>
        <label className="block text-sm font-semibold mb-1">{t('invites.community')}</label>
        <div className="relative">
          <div className="absolute inset-y-0 ltr:left-1 rtl:right-1 my-1 w-8 rounded-lg bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center"><Users size={12}/></div>
          <select value={community} onChange={e=>setCommunity(e.target.value)} className="input-field appearance-none ltr:pl-12 rtl:pr-12 pr-10">
            {communities.map(c => <option key={c.id}>{c.name}</option>)}
          </select>
          <ChevronDown size={14} className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)] pointer-events-none"/>
        </div>
      </div>
      <div>
        <label className="block text-sm font-semibold mb-1">{t('invites.course')} <span className="text-[var(--ink-soft)] font-normal">({t('common.optional')})</span></label>
        <div className="relative">
          <div className="absolute inset-y-0 ltr:left-1 rtl:right-1 my-1 w-8 rounded-lg bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center"><BookOpen size={12}/></div>
          <select className="input-field appearance-none ltr:pl-12 rtl:pr-12 pr-10"><option>Prayer Basics</option><option>Quran Basics</option></select>
        </div>
        <p className="text-xs text-[var(--ink-muted)] mt-1">{t('invites.courseHelp')}</p>
      </div>
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-semibold mb-1">{t('invites.expiry')}</label>
          <div className="relative">
            <Calendar size={14} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
            <select className="input-field appearance-none ltr:pl-9 rtl:pr-9 text-sm"><option>May 31, 2024</option></select>
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1">{t('invites.expiryHelp')}</p>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-semibold mb-1">{t('invites.maxUses')}</label>
          <div className="relative">
            <User size={14} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
            <select className="input-field appearance-none ltr:pl-9 rtl:pr-9 text-sm"><option>100</option></select>
          </div>
          <p className="text-xs text-[var(--ink-muted)] mt-1">{t('invites.maxUsesHelp')}</p>
        </div>
      </div>
      <div className="bg-[var(--accent-blue-tint)] border border-[var(--accent-blue-soft)] rounded-xl p-4 flex gap-3">
        <Info size={16} className="text-[var(--accent-blue)] mt-0.5"/>
        <div>
          <p className="text-sm text-[var(--accent-blue)] font-semibold">{t(type==='student'?'invites.studentInfo':'invites.teacherInfo')}</p>
          <p className="text-sm text-[var(--accent-blue)]/80 mt-1">{t(type==='student'?'invites.studentInfoDesc':'invites.teacherInfoDesc')}</p>
        </div>
      </div>
      <button type="button" className="btn-primary w-full !rounded-xl !py-3"><Send size={14}/> {t('common.createInvite')}</button>
    </form>
  );
};

const InvitesPage = ({ type }) => {
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { data: invites = [] } = useSWR(type==='student'?'student-invites':'teacher-invites', type==='student'?api.studentInvites:api.teacherInvites);
  const { data: communities = [] } = useSWR('communities', api.communities);

  return (
    <div data-testid={`invites-${type}`}>
      <PeopleTabs titleKey={type==='student'?'people.studentInvites':'people.teacherInvites'} subtitleKey={type==='student'?'invites.studentSubtitle':'invites.teacherSubtitle'} mobile={isMobile}
        action={isMobile ? <button className="btn-primary !p-2 !rounded-full"><Send size={14}/></button> : null}
      />

      <div className={`flex gap-6 ${isMobile ? 'flex-col px-4 pb-4' : 'px-8 pb-8'}`}>
        <FadeIn delay={0.05} className={`${isMobile ? 'w-full' : 'w-[420px]'} shrink-0 card-soft p-6`}>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-full bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] flex items-center justify-center"><Mail size={20}/></div>
            <div>
              <h3 className="text-lg font-bold">{t('invites.createNew')}</h3>
              <p className="text-sm text-[var(--ink-muted)]">{t(type==='student'?'invites.studentSubtitle':'invites.teacherSubtitle')}</p>
            </div>
          </div>
          <InviteForm type={type} communities={communities}/>
        </FadeIn>

        <FadeIn delay={0.1} className="flex-1 card-soft min-h-[400px]">
          <div className="px-6 py-5 border-b border-[var(--outline)]/40">
            <h3 className="text-lg font-bold">{t('invites.activeLinks')}</h3>
            <p className="text-sm text-[var(--ink-muted)] mt-1">{t(type==='student'?'invites.activeLinksDesc':'invites.activeLinksDescTeacher')}</p>
          </div>
          {!isMobile ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[var(--surface-container-low)]/40 text-xs text-[var(--ink-soft)] uppercase font-semibold">
                  <tr>
                    <th className="px-6 py-4 text-left">Target</th>
                    <th className="px-6 py-4 text-left">{t('invites.details')}</th>
                    <th className="px-6 py-4 text-left">{t('invites.expires')}</th>
                    <th className="px-6 py-4 text-center">{t('invites.uses')}</th>
                    <th className="px-6 py-4 text-center">{t('common.active').toUpperCase()}</th>
                    <th className="px-6 py-4 text-right">{t('people.table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--outline)]/30 text-sm">
                  {invites.map(inv => {
                    const isExpired = inv.status === 'Expired';
                    const c = inv.community ? colorFor(inv.community.color) : colorFor('green');
                    return (
                      <tr key={inv.id} className={`hover:bg-[var(--surface-container-low)]/40 ${isExpired ? 'opacity-60' : ''}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: c.soft + '70', color: c.accent }}>
                              {inv.target_type==='course' ? <BookOpen size={14}/> : <Users size={14}/>}
                            </div>
                            <div>
                              <div className="font-bold capitalize text-[var(--ink)]">{inv.target_type}</div>
                              <div className="text-[var(--ink-muted)] text-xs">{inv.course?.name || inv.community?.name}{inv.target_type==='course' && inv.community ? ` (${inv.community.name})` : ''}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-[var(--ink-muted)]">{inv.target_type==='course' ? t('invites.onlyCourse') : t('invites.allCourses')}</td>
                        <td className="px-6 py-4">
                          <div>{inv.expires}</div>
                          <div className={`text-xs ${isExpired ? 'text-[var(--status-error-text)] font-medium' : 'text-[var(--ink-muted)]'}`}>{isExpired ? t('common.expired') : `in ${inv.days_left} days`}</div>
                        </td>
                        <td className="px-6 py-4 text-center">{inv.uses} / {inv.max_uses}</td>
                        <td className="px-6 py-4 text-center"><StatusPill status={inv.status}/></td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button disabled={isExpired} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${isExpired ? 'opacity-50 cursor-not-allowed text-[var(--ink-soft)] border border-[var(--outline)]' : 'text-[var(--brand-pink)] border border-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)]'}`}><LinkIcon size={11}/> {t('common.copyLink')}</button>
                            <button className="p-1.5 hover:bg-[var(--surface-container-low)] rounded-lg"><MoreHorizontal size={14}/></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {invites.map(inv => {
                const c = inv.community ? colorFor(inv.community.color) : colorFor('green');
                return (
                  <div key={inv.id} className="card-soft p-3 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: c.soft + '70', color: c.accent }}>{inv.target_type==='course'?<BookOpen size={14}/>:<Users size={14}/>}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm">{inv.course?.name || inv.community?.name}</div>
                      <div className="text-[11px] text-[var(--ink-muted)]">{inv.uses}/{inv.max_uses} · {inv.expires}</div>
                    </div>
                    <StatusPill status={inv.status} className="!text-[10px]"/>
                  </div>
                );
              })}
            </div>
          )}
          <div className="px-6 py-4 border-t border-[var(--outline)]/40 flex items-center justify-between bg-white rounded-b-2xl">
            <span className="text-sm text-[var(--ink-muted)]">Showing 1 to {invites.length} of {invites.length}</span>
            <div className="flex items-center gap-1">
              <button className="w-8 h-8 rounded-full border border-[var(--outline)] flex items-center justify-center text-[var(--ink-soft)]"><X size={12}/></button>
              <button className="w-8 h-8 rounded-full bg-[var(--brand-pink)] text-white font-bold flex items-center justify-center text-xs">1</button>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
};

export const StudentInvitesPage = () => <InvitesPage type="student"/>;
export const TeacherInvitesPage = () => <InvitesPage type="teacher"/>;
export default StudentInvitesPage;
