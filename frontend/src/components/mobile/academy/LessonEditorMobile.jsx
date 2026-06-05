import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Save, Send, Play, Link as LinkIcon, UploadCloud, ChevronLeft } from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';

export default function LessonEditorMobile() {
  const { lessonId } = useParams();
  const { t } = useTranslation();
  const { data: lesson } = useSWR(lessonId !== 'new' ? ['lesson', lessonId] : null, () => api.lesson(lessonId));

  const [title, setTitle] = useState(lesson?.name || 'Washing the Hands');
  const [yt, setYt] = useState(lesson?.youtube || 'https://youtu.be/abc123');
  const [desc, setDesc] = useState(lesson?.description || 'Learn the correct way to wash the hands during Wudu.');

  React.useEffect(() => { if (lesson) { setTitle(lesson.name); setYt(lesson.youtube||''); setDesc(lesson.description||''); } }, [lesson]);

  return (
    <div className="pb-6" data-testid="lesson-editor-mobile">
      <div className="px-4 py-4 bg-[var(--surface-container-low)]">
        <button className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-2"><ChevronLeft size={14}/> Back</button>
        <h1 className="text-xl font-bold">{t('lesson.editTitle')}</h1>
        <p className="text-xs text-[var(--ink-muted)]">{t('lesson.subtitle')}</p>
      </div>

      <FadeIn delay={0.1} className="px-4 mt-4 space-y-4">
        <div className="card-soft p-4">
          <div className="aspect-video rounded-xl swatch-pink flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-[var(--brand-pink)] rounded-full flex items-center justify-center text-white"><Play size={18} className="ml-1"/></div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">{t('lesson.title')}</label>
          <input value={title} onChange={e=>setTitle(e.target.value)} className="input-field text-sm"/>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">{t('lesson.youtube')}</label>
          <div className="relative">
            <LinkIcon size={14} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--brand-pink)]"/>
            <input value={yt} onChange={e=>setYt(e.target.value)} className="input-field ltr:pl-9 rtl:pr-9 text-sm"/>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">{t('lesson.shortDesc')}</label>
          <textarea value={desc} onChange={e=>setDesc(e.target.value)} className="input-field resize-none h-24 text-sm"/>
        </div>
        <div className="border-2 border-dashed border-[var(--outline)] rounded-xl p-4 flex items-center gap-3 bg-[var(--surface-container-low)]/40">
          <UploadCloud size={20} className="text-[var(--brand-pink)]"/>
          <div className="text-xs">{t('lesson.dragDrop')}</div>
        </div>
      </FadeIn>

      <div className="px-4 mt-6 flex gap-2 sticky bottom-20">
        <button className="btn-outline-soft flex-1 !rounded-xl !py-3"><Save size={14}/> {t('common.saveDraft')}</button>
        <button className="btn-wine flex-1 !rounded-xl !py-3"><Send size={14}/> {t('common.publish')}</button>
      </div>
    </div>
  );
}
