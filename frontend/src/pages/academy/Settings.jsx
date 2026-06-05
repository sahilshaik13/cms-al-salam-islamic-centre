import React, { useEffect, useState } from 'react';
import useSWR from 'swr';
import { useTranslation } from 'react-i18next';
import { Save, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';

function ToggleRow({ label, desc, checked, onChange }) {
  return (
    <label className="flex items-start gap-3 py-3 border-b border-[var(--outline)]/30 last:border-0 cursor-pointer">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1" />
      <div>
        <div className="font-semibold text-sm">{label}</div>
        {desc && <div className="text-xs text-[var(--ink-muted)] mt-0.5">{desc}</div>}
      </div>
    </label>
  );
}

export default function SettingsPage() {
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { data } = useSWR('settings', api.settings);
  const [defaults, setDefaults] = useState({});
  const [language, setLanguage] = useState({});
  const [roles, setRoles] = useState({});

  useEffect(() => {
    if (!data) return;
    setDefaults(data.academy_defaults || {});
    setLanguage(data.language || {});
    setRoles(data.roles || {});
  }, [data]);

  if (!data) return <div className="p-4">{t('common.loading')}</div>;

  return (
    <div className={isMobile ? 'px-4 py-5 pb-24' : 'p-8'} data-testid="settings-page">
      <div className="flex justify-between items-start mb-6 gap-4 flex-wrap">
        <div>
          <h1 className={isMobile ? 'text-lg font-bold' : 'text-3xl font-bold mb-1'}>{t('settings.title')}</h1>
          <p className="text-sm text-[var(--ink-muted)]">{t('settings.subtitle')}</p>
        </div>
        <button type="button" className="btn-primary">
          <Save size={14} /> {t('settings.saveChanges')}
        </button>
      </div>

      <FadeIn>
        <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div className="card-soft p-5">
            <h2 className="font-bold mb-2">{t('settings.academyDefaults')}</h2>
            <ToggleRow
              label={t('settings.newStudentApproval')}
              desc={t('settings.newStudentApprovalDesc')}
              checked={!!defaults.new_student_approval}
              onChange={(v) => setDefaults((d) => ({ ...d, new_student_approval: v }))}
            />
            <ToggleRow
              label={t('settings.autoEnroll')}
              desc={t('settings.autoEnrollDesc')}
              checked={!!defaults.auto_enroll}
              onChange={(v) => setDefaults((d) => ({ ...d, auto_enroll: v }))}
            />
            <ToggleRow
              label={t('settings.teacherApproval')}
              desc={t('settings.teacherApprovalDesc')}
              checked={!!defaults.teacher_approval}
              onChange={(v) => setDefaults((d) => ({ ...d, teacher_approval: v }))}
            />
            <ToggleRow
              label={t('settings.lessonPreview')}
              desc={t('settings.lessonPreviewDesc')}
              checked={!!defaults.lesson_preview}
              onChange={(v) => setDefaults((d) => ({ ...d, lesson_preview: v }))}
            />
          </div>

          <div className="card-soft p-5">
            <h2 className="font-bold mb-3">{t('settings.languageDefaults')}</h2>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">{t('settings.primaryLanguage')}</label>
                <select
                  className="input-field text-sm"
                  value={language.primary || 'English'}
                  onChange={(e) => setLanguage((l) => ({ ...l, primary: e.target.value }))}
                >
                  <option>{t('settings.english')}</option>
                  <option>{t('settings.arabic')}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t('settings.defaultDirection')}</label>
                <select
                  className="input-field text-sm"
                  value={language.direction || 'LTR'}
                  onChange={(e) => setLanguage((l) => ({ ...l, direction: e.target.value }))}
                >
                  <option>{t('settings.ltr')}</option>
                  <option>{t('settings.rtl')}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card-soft p-5">
            <h2 className="font-bold mb-3">{t('settings.roleDefaults')}</h2>
            <p className="text-xs text-[var(--ink-muted)] mb-3">{t('settings.rolesDesc')}</p>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">{t('settings.newStudentRole')}</label>
                <input className="input-field text-sm" value={roles.new_student_role || ''} readOnly />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t('settings.newTeacherRole')}</label>
                <input className="input-field text-sm" value={roles.new_teacher_role || ''} readOnly />
              </div>
            </div>
          </div>

          <div className="card-soft p-5">
            <h2 className="font-bold mb-3">{t('settings.integrationStatus')}</h2>
            <p className="text-xs text-[var(--brand-sage)] flex items-center gap-1 mb-3">
              <CheckCircle2 size={14} /> {t('settings.allWorking')}
            </p>
            <div className="space-y-2">
              {(data.integrations || []).map((item) => (
                <div key={item.name} className="flex justify-between items-center text-sm py-2 border-b border-[var(--outline)]/20 last:border-0">
                  <div>
                    <div className="font-semibold">{item.name}</div>
                    <div className="text-xs text-[var(--ink-muted)]">{item.desc}</div>
                  </div>
                  <span className="pill-success text-[10px]">{item.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`card-soft p-5 ${isMobile ? '' : 'col-span-2'}`}>
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold">{t('settings.recentFailures')}</h2>
              <button type="button" className="text-xs text-[var(--brand-pink)] font-semibold">
                {t('settings.viewAllSentry')}
              </button>
            </div>
            <div className="space-y-3">
              {(data.recent_failures || []).map((f) => (
                <div key={f.id} className="flex items-start gap-3 p-3 rounded-xl bg-[var(--surface-container-low)]">
                  <AlertTriangle size={16} className="text-[var(--accent-orange)] shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{f.issue}</div>
                    <div className="text-xs text-[var(--ink-muted)]">{f.desc}</div>
                    <div className="text-[10px] text-[var(--ink-soft)] mt-1">
                      {f.env} · {f.when}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-[var(--ink-muted)] mt-4">{t('settings.safe')}</p>
          </div>
        </div>

        <p className="text-xs text-[var(--ink-muted)] mt-6">
          {t('settings.lastSaved')}: {data.last_saved}
        </p>
      </FadeIn>
    </div>
  );
}
