import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Users, BookOpen, ClipboardList, Video, ArrowRight, BookPlus, UserPlus, ClipboardCheck, AlertTriangle, Book } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { AreaChart, Area, ResponsiveContainer, XAxis, PieChart, Pie, Cell } from 'recharts';
import { FadeIn } from '@/components/shared/PageTransition';

export default function OverviewMobile() {
  const { t } = useTranslation();
  const { data: stats = {} } = useSWR('overview', api.overviewStats);

  const KPIS = [
    { k: 'totalStudents',  Icon: Users,       v: stats.total_students,  d: t('overview.thisWeek', { count: stats.students_this_week || 0 }), bg: 'bg-[var(--brand-sage-tint)]',  fg: 'text-[var(--brand-sage)]' },
    { k: 'activeCourses',  Icon: BookOpen,    v: stats.active_courses,  d: t('overview.thisWeek', { count: stats.courses_this_week || 0 }), bg: 'bg-[var(--accent-blue-tint)]', fg: 'text-[var(--accent-blue)]' },
    { k: 'pendingGrading', Icon: ClipboardList,v: stats.pending_grading, d: t('overview.needsReview'), bg: 'bg-[var(--brand-pink-tint)]',  fg: 'text-[var(--brand-pink)]' },
    { k: 'upcomingClasses',Icon: Video,       v: stats.upcoming_classes,d: t('overview.next7Days'),    bg: 'bg-[var(--accent-orange-tint)]',fg:'text-[var(--accent-orange)]' },
  ];

  return (
    <div className="px-4 py-5" data-testid="overview-mobile">
      <h1 className="font-display text-xl tracking-[0.15em] uppercase mb-1">{t('overview.title')}</h1>
      <div className="text-xs text-[var(--ink-muted)] flex items-center gap-1 mb-5"><Calendar size={12}/> May 12 – May 18, 2025</div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {KPIS.map((c, i) => (
          <FadeIn key={c.k} delay={i*0.05}>
            <div className="glass-card p-4">
              <div className={`w-9 h-9 rounded-full ${c.bg} ${c.fg} flex items-center justify-center mb-2`}><c.Icon size={16}/></div>
              <div className="text-2xl font-bold leading-none">{c.v?.toLocaleString?.() ?? c.v}</div>
              <div className="text-[11px] text-[var(--ink-muted)] mt-1">{t(`overview.${c.k}`)}</div>
              <div className={`text-[10px] mt-1 font-medium ${c.fg}`}>{c.d}</div>
            </div>
          </FadeIn>
        ))}
      </div>

      <FadeIn delay={0.2} className="glass-card p-5 mb-5">
        <h3 className="font-semibold text-sm mb-3">{t('overview.studentProgress')}</h3>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.progress_chart || []}>
              <defs><linearGradient id="pmob" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#E63B6A" stopOpacity={0.5}/><stop offset="100%" stopColor="#E63B6A" stopOpacity={0.02}/></linearGradient></defs>
              <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} stroke="#76786D"/>
              <Area type="monotone" dataKey="value" stroke="#E63B6A" strokeWidth={2.5} fill="url(#pmob)"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </FadeIn>

      <FadeIn delay={0.28} className="glass-card p-5 mb-5">
        <h3 className="font-semibold text-sm mb-3">{t('overview.courseCompletion')}</h3>
        <div className="relative h-40">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={stats.completion_segments || []} dataKey="value" innerRadius={48} outerRadius={72} paddingAngle={3} startAngle={90} endAngle={-270}>
                {(stats.completion_segments || []).map((seg, idx) => <Cell key={idx} fill={seg.color}/>)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold">{stats.completion_pct}%</span>
            <span className="text-[11px] text-[var(--ink-muted)]">Completed</span>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.34}>
        <h3 className="font-semibold text-sm mb-3">{t('overview.quickLinks')}</h3>
        <div className="grid grid-cols-2 gap-3 mb-5">
          <Link to="/academy/content" className="rounded-2xl p-4 bg-[var(--brand-pink-tint)] border border-[var(--brand-pink-soft)] text-center">
            <BookPlus size={20} className="text-[var(--brand-pink)] mx-auto mb-2"/>
            <span className="font-semibold text-xs text-[var(--brand-pink)]">{t('overview.addCourse')}</span>
          </Link>
          <Link to="/academy/people/student-invites" className="rounded-2xl p-4 bg-[var(--brand-sage-tint)] border border-[var(--brand-sage-soft)] text-center">
            <UserPlus size={20} className="text-[var(--brand-sage)] mx-auto mb-2"/>
            <span className="font-semibold text-xs text-[var(--brand-sage)]">{t('overview.inviteStudent')}</span>
          </Link>
          <Link to="/academy/live" className="rounded-2xl p-4 bg-[var(--accent-blue-tint)] border border-[var(--accent-blue-soft)] text-center">
            <Video size={20} className="text-[var(--accent-blue)] mx-auto mb-2"/>
            <span className="font-semibold text-xs text-[var(--accent-blue)]">{t('overview.createLiveClass')}</span>
          </Link>
          <Link to="/academy/tests/pending" className="rounded-2xl p-4 bg-[var(--accent-orange-tint)] border border-[var(--accent-orange-soft)] text-center">
            <ClipboardCheck size={20} className="text-[var(--accent-orange)] mx-auto mb-2"/>
            <span className="font-semibold text-xs text-[var(--accent-orange)]">{t('overview.reviewTests')}</span>
          </Link>
        </div>
      </FadeIn>

      <FadeIn delay={0.4} className="glass-card p-5 mb-5">
        <h3 className="font-semibold text-sm mb-3">{t('overview.recentFailures')}</h3>
        <div className="space-y-2">
          {(stats.recent_failures || []).map(f => (
            <div key={f.id} className="flex items-start gap-2 p-3 rounded-xl bg-[var(--brand-pink-tint)]/40 border border-[var(--brand-pink-soft)]">
              <AlertTriangle size={14} className="text-[var(--status-error-text)] mt-0.5"/>
              <div className="flex-1"><div className="text-xs font-semibold">{f.title}</div><div className="text-[10px] text-[var(--ink-soft)]">{f.when}</div></div>
            </div>
          ))}
        </div>
      </FadeIn>
    </div>
  );
}
