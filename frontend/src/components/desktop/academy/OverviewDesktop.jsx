import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Download, Users, BookOpen, ClipboardList, Video, ArrowRight, BookPlus, UserPlus, ClipboardCheck, AlertTriangle, UserCircle, Book } from 'lucide-react';
import { Link } from 'react-router-dom';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, Area, AreaChart, PieChart, Pie, Cell } from 'recharts';
import { FadeIn } from '@/components/shared/PageTransition';

const STAT_CONFIG = [
  { key: 'totalStudents',  icon: Users,       tint: 'bg-[var(--brand-sage-tint)]',  text: 'text-[var(--brand-sage)]',   ring: 'bg-[var(--brand-sage-soft)]' },
  { key: 'activeCourses',  icon: BookOpen,    tint: 'bg-[var(--accent-blue-tint)]', text: 'text-[var(--accent-blue)]',  ring: 'bg-[var(--accent-blue-soft)]' },
  { key: 'pendingGrading', icon: ClipboardList,tint: 'bg-[var(--brand-pink-tint)]',  text: 'text-[var(--brand-pink)]',   ring: 'bg-[var(--brand-pink-soft)]' },
  { key: 'upcomingClasses',icon: Video,       tint: 'bg-[var(--accent-orange-tint)]',text:'text-[var(--accent-orange)]', ring: 'bg-[var(--accent-orange-soft)]' },
];

export default function OverviewDesktop() {
  const { t } = useTranslation();
  const { data } = useSWR('overview', api.overviewStats);
  const stats = data || {};
  const cards = [
    { value: stats.total_students,  label: t('overview.totalStudents'),  delta: t('overview.thisWeek', { count: stats.students_this_week || 0 }), key: 'totalStudents' },
    { value: stats.active_courses,  label: t('overview.activeCourses'),  delta: t('overview.thisWeek', { count: stats.courses_this_week || 0 }), key: 'activeCourses' },
    { value: stats.pending_grading, label: t('overview.pendingGrading'), delta: t('overview.needsReview'), key: 'pendingGrading', cta: { to: '/academy/tests/pending', label: t('overview.reviewNow') } },
    { value: stats.upcoming_classes,label: t('overview.upcomingClasses'),delta: t('overview.next7Days'), key: 'upcomingClasses' },
  ];

  return (
    <div className="p-8" data-testid="overview-desktop">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-2xl tracking-[0.18em] uppercase" data-testid="overview-title">{t('overview.title')}</h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-[var(--outline)] rounded-xl px-4 py-2 text-sm text-[var(--ink-muted)]">
            <Calendar size={14} /> May 12 – May 18, 2025
          </div>
          <button className="btn-primary !rounded-xl"><Download size={16}/> {t('common.export')}</button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {cards.map((c, i) => {
          const cfg = STAT_CONFIG.find(s => s.key === c.key);
          return (
            <FadeIn key={c.key} delay={i*0.06}>
              <div className="glass-card p-6 relative overflow-hidden">
                <div className={`absolute -bottom-4 -right-4 w-32 h-32 ${cfg.ring} opacity-50 rounded-full blur-2xl`}/>
                <div className="flex items-start gap-4 relative z-10">
                  <div className={`w-12 h-12 rounded-full ${cfg.tint} ${cfg.text} flex items-center justify-center`}>
                    <cfg.icon size={20}/>
                  </div>
                  <div className="flex-1">
                    <p className="text-[var(--ink-muted)] font-medium mb-1 text-sm">{c.label}</p>
                    <h3 className="text-3xl font-bold mb-1">{c.value?.toLocaleString?.() ?? c.value}</h3>
                    <p className={`text-xs font-medium ${cfg.text}`}>{c.delta}</p>
                    {c.cta && (
                      <Link to={c.cta.to} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold hover:text-[var(--brand-pink)]">
                        {c.cta.label} <ArrowRight size={12}/>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </FadeIn>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <FadeIn delay={0.25} className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold">{t('overview.studentProgress')}</h3>
            <div className="text-xs text-[var(--ink-muted)] border border-[var(--outline)] rounded-lg px-3 py-1.5 bg-white">This Week</div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.progress_chart || []}>
                <defs>
                  <linearGradient id="prog" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#E63B6A" stopOpacity={0.45}/>
                    <stop offset="100%" stopColor="#E63B6A" stopOpacity={0.02}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tickLine={false} axisLine={false} stroke="#76786D" fontSize={12}/>
                <YAxis tickLine={false} axisLine={false} stroke="#76786D" fontSize={12}/>
                <Tooltip cursor={{ stroke: '#E63B6A', strokeWidth: 1, strokeDasharray: '3 3' }}/>
                <Area type="monotone" dataKey="value" stroke="#E63B6A" strokeWidth={2.5} fill="url(#prog)"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </FadeIn>

        <FadeIn delay={0.32} className="glass-card p-6">
          <h3 className="font-semibold mb-6">{t('overview.courseCompletion')}</h3>
          <div className="relative h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.completion_segments || []} dataKey="value" innerRadius={60} outerRadius={90} paddingAngle={4} startAngle={90} endAngle={-270}>
                  {(stats.completion_segments || []).map((seg, idx) => <Cell key={idx} fill={seg.color}/>)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold">{stats.completion_pct}%</span>
              <span className="text-xs text-[var(--ink-muted)]">Completed</span>
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <FadeIn delay={0.38} className="glass-card p-6 lg:col-span-2">
          <h3 className="font-semibold mb-6">{t('overview.quickLinks')}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/academy/content" className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--brand-pink-tint)] hover:bg-[var(--brand-pink-soft)] border border-[var(--brand-pink-soft)] transition-all text-center">
              <BookPlus size={24} className="text-[var(--brand-pink)] mb-3"/>
              <span className="font-semibold text-[var(--brand-pink)] text-sm">{t('overview.addCourse')}</span>
            </Link>
            <Link to="/academy/people/student-invites" className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--brand-sage-tint)] hover:bg-[var(--brand-sage-soft)] border border-[var(--brand-sage-soft)] transition-all text-center">
              <UserPlus size={24} className="text-[var(--brand-sage)] mb-3"/>
              <span className="font-semibold text-[var(--brand-sage)] text-sm">{t('overview.inviteStudent')}</span>
            </Link>
            <Link to="/academy/live" className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--accent-blue-tint)] hover:bg-[var(--accent-blue-soft)] border border-[var(--accent-blue-soft)] transition-all text-center">
              <Video size={24} className="text-[var(--accent-blue)] mb-3"/>
              <span className="font-semibold text-[var(--accent-blue)] text-sm">{t('overview.createLiveClass')}</span>
            </Link>
            <Link to="/academy/tests/pending" className="flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--accent-orange-tint)] hover:bg-[var(--accent-orange-soft)] border border-[var(--accent-orange-soft)] transition-all text-center">
              <ClipboardCheck size={24} className="text-[var(--accent-orange)] mb-3"/>
              <span className="font-semibold text-[var(--accent-orange)] text-sm">{t('overview.reviewTests')}</span>
            </Link>
          </div>
        </FadeIn>

        <FadeIn delay={0.45} className="flex flex-col gap-6">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">{t('overview.recentFailures')}</h3>
              <a className="text-xs font-semibold text-[var(--brand-pink)] inline-flex items-center gap-1">{t('common.viewAll')} <ArrowRight size={12}/></a>
            </div>
            <div className="space-y-3">
              {(stats.recent_failures || []).map(f => (
                <div key={f.id} className="flex items-start gap-3 p-3 rounded-xl border border-[var(--brand-pink-soft)] bg-[var(--brand-pink-tint)]/40">
                  <AlertTriangle size={16} className="text-[var(--status-error-text)] mt-0.5"/>
                  <div>
                    <p className="text-sm font-semibold">{f.title}</p>
                    <p className="text-[11px] text-[var(--ink-soft)]">{f.when}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">{t('overview.recentActivity')}</h3>
              <a className="text-xs font-semibold text-[var(--brand-pink)] inline-flex items-center gap-1">{t('common.viewAll')} <ArrowRight size={12}/></a>
            </div>
            <div className="space-y-4">
              {(stats.recent_activity || []).map(a => (
                <div key={a.id} className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${a.color==='green'?'bg-[var(--brand-sage-tint)] text-[var(--brand-sage)]': a.color==='blue'?'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]':'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)]'}`}>
                    {a.icon==='book' && <Book size={14}/>}
                    {a.icon==='user-plus' && <UserPlus size={14}/>}
                    {a.icon==='clipboard' && <ClipboardList size={14}/>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{a.text}</p>
                    <p className="text-[11px] text-[var(--ink-soft)]">by {a.by}</p>
                  </div>
                  <span className="text-[11px] text-[var(--ink-soft)]">{a.when}</span>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
