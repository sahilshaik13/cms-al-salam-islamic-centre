import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Edit, UserCheck, Link as LinkIcon, Copy, UserCircle, UserPlus, ArrowRight, BookOpen, ChevronLeft } from 'lucide-react';
import { CategoryPill, Avatar } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';

export default function CommunityDetailMobile() {
  const { communityId } = useParams();
  const { t } = useTranslation();
  const { data } = useSWR(['community', communityId], () => api.community(communityId));
  if (!data) return <div className="p-4">{t('common.loading')}</div>;
  const cc = colorFor(data.color);

  return (
    <div className="pb-6" data-testid="community-detail-mobile">
      <div className="h-32 relative" style={{ background: cc.soft + '90' }}>
        <Link to="/academy/content" className="absolute top-3 left-3 w-9 h-9 bg-white rounded-full flex items-center justify-center"><ChevronLeft size={18}/></Link>
        <button className="absolute top-3 right-3 px-3 py-1.5 bg-white rounded-full text-xs font-semibold"><Edit size={11} className="inline mr-1"/> {t('common.edit')}</button>
      </div>
      <div className="px-4 -mt-12 relative">
        <div className="w-24 h-24 rounded-full border-4 border-white flex items-center justify-center" style={{ background: cc.soft, color: cc.accent }}>
          <UserCircle size={36}/>
        </div>
        <h1 className="text-2xl font-bold mt-3">{data.name}</h1>
        <div className="flex gap-2 mt-2 flex-wrap">
          <CategoryPill label={data.language} color={data.color}/>
          <span className="pill pill-neutral">{data.gender}</span>
        </div>
        <div className="flex gap-4 text-xs text-[var(--ink-muted)] mt-3">
          <span>{data.teachers_count} {t('communities.teachers')}</span>
          <span>{data.courses_count} {t('communities.courses')}</span>
        </div>
      </div>

      <FadeIn delay={0.1} className="px-4 mt-5 space-y-4">
        <div className="card-soft p-4">
          <div className="flex items-center gap-2 mb-2"><UserCheck size={14} className="text-[var(--brand-sage)]"/><h3 className="font-bold text-sm">{t('community.eligibility')}</h3></div>
          <p className="text-xs text-[var(--ink-muted)] mb-1">{t('community.eligibilityQ')}</p>
          <p className="text-sm font-medium">{data.description}</p>
        </div>
        <div className="card-soft p-4 bg-[var(--accent-blue-tint)]/30">
          <div className="flex items-center gap-2 mb-2"><LinkIcon size={14} className="text-[var(--accent-blue)]"/><h3 className="font-bold text-sm">{t('community.inviteLink')}</h3></div>
          <div className="flex items-center bg-white border border-[var(--outline)] rounded-lg p-1.5">
            <input readOnly value={data.invite_link} className="flex-1 bg-transparent border-none text-xs text-[var(--ink-muted)] px-2 focus:outline-none truncate"/>
            <button className="btn-primary !p-2 !rounded-md"><Copy size={12}/></button>
          </div>
        </div>
        <div className="card-soft p-4 bg-[var(--accent-orange-tint)]/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2"><UserCircle size={14} className="text-[var(--accent-orange)]"/><h3 className="font-bold text-sm">{t('community.teachersTitle')} ({data.teachers_count})</h3></div>
            <button className="btn-outline-soft !px-2 !py-1 !text-[10px]"><UserPlus size={11}/></button>
          </div>
          <div className="flex -space-x-2">
            {data.teachers.slice(0,5).map(tc => <Avatar key={tc.id} initials={tc.initials} color={tc.avatar_color} size={28} className="border-2 border-white"/>)}
          </div>
        </div>

        <div>
          <h3 className="font-bold mb-3">{t('community.coursesIn')} ({data.courses.length})</h3>
          <div className="space-y-3">
            {data.courses.slice(0, 6).map(c => {
              const ccol = colorFor(c.color);
              return (
                <Link key={c.id} to={`/academy/content/${communityId}/courses/${c.id}`} className="card-soft p-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: ccol.soft + '90', color: ccol.accent }}><BookOpen size={18}/></div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm truncate">{c.name}</div>
                    <div className="text-[11px] text-[var(--ink-muted)]">{c.lessons_count} lessons · {c.students_count} students</div>
                  </div>
                  <ArrowRight size={14} className="text-[var(--brand-pink)]"/>
                </Link>
              );
            })}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
