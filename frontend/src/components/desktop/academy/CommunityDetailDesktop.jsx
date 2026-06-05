import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Edit, Image as ImageIcon, UserCheck, Link as LinkIcon, Copy, UserCircle, UserPlus, ArrowRight, BookOpen, ChevronLeft } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { CategoryPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';

const CourseTile = ({ c, communityId }) => {
  const cc = colorFor(c.color);
  return (
    <Link to={`/academy/content/${communityId}/courses/${c.id}`} className="card-soft overflow-hidden flex flex-col hover:shadow-md transition-shadow group">
      <div className="p-5 flex-1 border-b border-[var(--outline)]/40">
        <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 text-2xl" style={{ background: cc.soft + '99', color: cc.accent }}>
          <BookOpen size={22}/>
        </div>
        <h4 className="font-bold mb-2 leading-tight">{c.name}</h4>
        <p className="text-sm text-[var(--ink-muted)] line-clamp-3">{c.description}</p>
      </div>
      <div className="p-4 bg-[var(--surface-container-low)]/40">
        <div className="flex items-center gap-3 text-xs text-[var(--ink-muted)] font-medium mb-3">
          <span>{c.lessons_count} {useTranslation().t('courses.lessons')}</span>
          <span>•</span>
          <span>{c.students_count} {useTranslation().t('courses.students')}</span>
        </div>
        <button className="btn-primary !py-1.5 !px-3 !text-xs w-full">{useTranslation().t('common.open')} <ArrowRight size={12}/></button>
      </div>
    </Link>
  );
};

export default function CommunityDetailDesktop() {
  const { communityId } = useParams();
  const { t } = useTranslation();
  const { data } = useSWR(['community', communityId], () => api.community(communityId));
  if (!data) return <div className="p-8 text-[var(--ink-muted)]">{t('common.loading')}</div>;
  const cc = colorFor(data.color);

  return (
    <div className="p-8" data-testid="community-detail-desktop">
      <Breadcrumb items={[
        { label: t('nav.content'), to: '/academy/content' },
        { label: data.name },
      ]}/>

      {/* Hero */}
      <FadeIn delay={0.05}>
        <div className="card-soft overflow-hidden mt-6">
          <div className="h-48 relative flex items-end justify-end px-12 pb-4" style={{ background: cc.soft + '70' }}>
            <svg viewBox="0 0 600 200" className="absolute bottom-0 right-0 w-1/2 opacity-60">
              <path d="M120 200 q-40 -90 60 -90 q40 0 60 50 v40z" fill={cc.accent} opacity="0.35"/>
              <rect x="170" y="60" width="10" height="20" fill={cc.accent}/>
              <ellipse cx="350" cy="200" rx="80" ry="40" fill={cc.accent} opacity="0.25"/>
            </svg>
            <button className="btn-outline-soft !px-4 !py-2 !rounded-lg relative z-10"><Edit size={12}/> {t('community.editDetails')}</button>
          </div>
          <div className="px-8 pb-6 pt-4 flex gap-6 relative">
            <div className="w-32 h-32 rounded-full bg-white border-4 border-white shadow-md flex items-center justify-center text-4xl -mt-16 z-10" style={{ background: cc.soft, color: cc.accent }}>
              <UserCircle size={48}/>
            </div>
            <div className="flex-1 pt-2">
              <h2 className="text-3xl font-bold mb-3">{data.name}</h2>
              <div className="flex items-center gap-3 text-sm text-[var(--ink-muted)]">
                <CategoryPill label={data.language} color={data.color}/>
                <span className="bg-[var(--surface-container-high)] text-[var(--ink-muted)] px-3 py-1 rounded-full text-xs font-semibold">{data.gender}</span>
                <span>{data.teachers_count} {t('communities.teachers')}</span>
                <span>•</span>
                <span>{data.courses_count} {t('communities.courses')}</span>
              </div>
            </div>
          </div>
          <div className="px-8 py-4 border-t border-[var(--outline)]/40 flex items-center justify-between bg-white/50">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded bg-[var(--surface-container)] flex items-center justify-center text-[var(--ink-soft)]"><ImageIcon size={18}/></div>
              <div>
                <div className="font-semibold text-sm">Community Banner / Logo</div>
                <div className="text-xs text-[var(--ink-soft)]">Recommended size: 1600 x 400px</div>
              </div>
            </div>
            <button className="btn-outline-soft !px-4 !py-2 !rounded-lg">{t('community.changeImage')}</button>
          </div>
        </div>
      </FadeIn>

      {/* Info cards */}
      <FadeIn delay={0.15}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="card-soft p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center"><UserCheck size={14}/></div>
              <h3 className="font-bold">{t('community.eligibility')}</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-[var(--ink-muted)] mb-1">{t('community.eligibilityQ')}</div>
                <div className="font-medium">{data.description}</div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-[var(--ink-muted)]">{t('community.approval')}</span>
                <span className="pill pill-success">{data.approval_required ? t('common.yes') : t('community.approvalNo')}</span>
              </div>
            </div>
          </div>
          <div className="card-soft p-6 bg-[var(--accent-blue-tint)]/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center"><LinkIcon size={14}/></div>
              <h3 className="font-bold">{t('community.inviteLink')}</h3>
            </div>
            <p className="text-sm text-[var(--ink-muted)] mb-4">{t('community.inviteLinkDesc')}</p>
            <div className="flex items-center bg-white border border-[var(--outline)] rounded-lg p-1.5">
              <input readOnly value={data.invite_link} className="flex-1 bg-transparent border-none text-sm text-[var(--ink-muted)] px-3 focus:outline-none truncate"/>
              <button className="btn-primary !py-2 !px-3 !text-xs"><Copy size={12}/> {t('common.copyLink')}</button>
            </div>
          </div>
          <div className="card-soft p-6 bg-[var(--accent-orange-tint)]/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-[var(--accent-orange-tint)] text-[var(--accent-orange)] flex items-center justify-center"><UserCircle size={14}/></div>
              <h3 className="font-bold">{t('community.teachersTitle')} ({data.teachers_count})</h3>
            </div>
            <p className="text-sm text-[var(--ink-muted)] mb-4">{t('community.teachersDesc')}</p>
            <div className="flex items-center justify-between">
              <div className="flex -space-x-2">
                {data.teachers.slice(0,4).map(tc => (
                  <Avatar key={tc.id} initials={tc.initials} color={tc.avatar_color} size={32} className="border-2 border-white"/>
                ))}
                {data.teachers.length > 4 && (
                  <div className="w-8 h-8 rounded-full bg-[var(--surface-container)] text-[var(--ink-muted)] border-2 border-white flex items-center justify-center text-xs font-bold">+{data.teachers.length - 4}</div>
                )}
              </div>
              <button className="btn-outline-soft !px-3 !py-1.5 !text-xs"><UserPlus size={12}/> {t('community.assignTeacher')}</button>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Courses */}
      <FadeIn delay={0.25}>
        <div className="mt-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <h3 className="text-xl font-bold">{t('community.coursesIn')} <span className="text-[var(--ink-muted)] font-normal text-lg">({data.courses.length})</span></h3>
              <div className="flex-1 h-px bg-[var(--outline)]/40 min-w-[60px]"/>
            </div>
            <Link to={`/academy/content/${communityId}/courses`} className="btn-primary !rounded-lg !text-xs">View all courses</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.courses.slice(0, 4).map(c => <CourseTile key={c.id} c={c} communityId={communityId}/>)}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
