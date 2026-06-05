import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { Save, Send, Play, PlayCircle, Link as LinkIcon, UploadCloud, Image as ImageIcon, ClipboardList, X, ChevronDown, BookOpen, Layers, Clock } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { FadeIn } from '@/components/shared/PageTransition';
import { CheckCircle2 } from 'lucide-react';

export default function LessonEditorDesktop() {
  const { lessonId } = useParams();
  const { t } = useTranslation();
  const { data: lesson } = useSWR(lessonId !== 'new' ? ['lesson', lessonId] : null, () => api.lesson(lessonId));

  const [title, setTitle] = useState(lesson?.name || 'Washing the Hands');
  const [type, setType] = useState(lesson?.type || 'Video');
  const [yt, setYt] = useState(lesson?.youtube || 'https://youtu.be/abc123Example');
  const [desc, setDesc] = useState(lesson?.description || 'Learn the correct way to wash the hands during Wudu with intention and Sunnah.');
  const [status, setStatus] = useState(lesson?.status || 'Published');

  React.useEffect(() => {
    if (lesson) {
      setTitle(lesson.name);
      setType(lesson.type);
      setYt(lesson.youtube || '');
      setDesc(lesson.description || '');
      setStatus(lesson.status || 'Published');
    }
  }, [lesson]);

  return (
    <div className="p-8 max-w-7xl mx-auto" data-testid="lesson-editor-desktop">
      <div className="flex items-start justify-between mb-8">
        <div>
          <Breadcrumb items={[
            { label: t('nav.content'), to: '/academy/content' },
            { label: 'Prayer Basics', to: '#' },
            { label: 'Wudu', to: '#' },
            { label: 'Lesson' },
          ]}/>
          <h2 className="text-3xl font-bold mt-4 mb-1">{t('lesson.editTitle')}</h2>
          <p className="text-[var(--ink-muted)]">{t('lesson.subtitle')}</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-outline-soft !rounded-xl !px-6 !py-2.5"><Save size={14}/> {t('common.saveDraft')}</button>
          <button className="btn-wine !rounded-xl !px-6 !py-2.5"><Send size={14}/> {t('common.publish')}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <FadeIn delay={0.08} className="lg:col-span-2 space-y-6">
          <div className="card-soft p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">{t('lesson.title')} <span className="text-[var(--brand-pink)]">*</span></label>
                <input value={title} onChange={e=>setTitle(e.target.value)} className="input-field" data-testid="lesson-title-input"/>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('lesson.type')} <span className="text-[var(--brand-pink)]">*</span></label>
                <div className="relative">
                  <PlayCircle size={14} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--brand-pink)]"/>
                  <select value={type} onChange={e=>setType(e.target.value)} className="input-field ltr:pl-9 rtl:pr-9 appearance-none">
                    <option>Video</option><option>Audio</option><option>Document</option><option>PDF</option><option>Text</option>
                  </select>
                  <ChevronDown size={14} className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)] pointer-events-none"/>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('lesson.youtube')} <span className="text-[var(--brand-pink)]">*</span></label>
              <div className="relative">
                <LinkIcon size={14} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--brand-pink)]"/>
                <input value={yt} onChange={e=>setYt(e.target.value)} className="input-field ltr:pl-9 rtl:pr-9"/>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-1">{t('lesson.youtubeHelp')}</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('lesson.shortDesc')} <span className="text-[var(--brand-pink)]">*</span></label>
              <div className="relative">
                <textarea value={desc} onChange={e=>setDesc(e.target.value)} className="input-field resize-none h-24"/>
                <div className="absolute bottom-2 right-3 text-xs text-[var(--ink-soft)]">{desc.length} / 200</div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('lesson.materials')} <span className="text-[var(--ink-soft)] font-normal">({t('common.optional')})</span></label>
              <p className="text-xs text-[var(--ink-muted)] mb-2">{t('lesson.materialsDesc')}</p>
              <div className="border-2 border-dashed border-[var(--outline)] rounded-xl p-6 flex items-center justify-between bg-[var(--surface-container-low)]/40">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[var(--brand-pink-tint)] flex items-center justify-center text-[var(--brand-pink)]"><UploadCloud size={18}/></div>
                  <div>
                    <p className="text-sm font-medium">{t('lesson.dragDrop')}</p>
                    <p className="text-xs text-[var(--ink-soft)]">{t('lesson.dragDropFormats')}</p>
                  </div>
                </div>
                <Link to="/academy/content/media" className="btn-outline-soft !text-xs !text-[var(--accent-teal)]"><ImageIcon size={12}/> {t('lesson.chooseMedia')}</Link>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('lesson.attachTest')} <span className="text-[var(--ink-soft)] font-normal">({t('common.optional')})</span></label>
              <p className="text-xs text-[var(--ink-muted)] mb-2">{t('lesson.attachTestDesc')}</p>
              <div className="flex gap-3 items-center">
                <div className="relative flex-1">
                  <ClipboardList size={14} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--brand-pink)]"/>
                  <input readOnly value="Wudu Test" className="input-field ltr:pl-9 rtl:pr-9 bg-white"/>
                  <X size={12} className="absolute top-1/2 -translate-y-1/2 ltr:right-9 rtl:left-9 text-[var(--ink-soft)] cursor-pointer"/>
                  <ChevronDown size={12} className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)]"/>
                </div>
                <button className="btn-outline-soft !text-[var(--accent-teal)]"><LinkIcon size={12}/> {t('lesson.attachTest')}</button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-3">{t('lesson.publishStatus')}</label>
              <div className="flex items-center gap-8">
                {['Published', 'Draft', 'Scheduled'].map(s => (
                  <label key={s} className="flex items-start gap-3 cursor-pointer">
                    <input type="radio" name="status" checked={status===s} onChange={() => setStatus(s)} className="mt-0.5"/>
                    <div>
                      <div className="text-sm font-medium">{s}</div>
                      <div className="text-xs text-[var(--ink-soft)]">{s === 'Published' ? 'Visible to students' : s === 'Draft' ? 'Only visible to staff' : 'Publish at a later date'}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </FadeIn>

        <FadeIn delay={0.18} className="lg:col-span-1">
          <div className="card-soft p-6 sticky top-6">
            <h3 className="text-lg font-bold mb-4">{t('lesson.preview')}</h3>
            <div className="relative rounded-xl overflow-hidden mb-5 aspect-video bg-[var(--surface-container)] border border-[var(--outline)] group cursor-pointer">
              <div className="absolute inset-0 swatch-pink flex items-center justify-center">
                <div className="w-14 h-14 bg-[var(--brand-pink)] rounded-full flex items-center justify-center text-white shadow-lg shadow-[var(--brand-pink)]/30"><Play size={22} className="ml-1"/></div>
              </div>
            </div>
            <h4 className="text-xl font-bold mb-2">{title}</h4>
            <span className="pill pill-pink mb-4">{t('lesson.videoLesson')}</span>
            <p className="text-sm text-[var(--ink-muted)] mb-6 leading-relaxed">{desc}</p>
            <div className="space-y-4 mb-6 text-sm">
              <div className="flex items-center"><BookOpen size={14} className="w-6 text-[var(--ink-soft)]"/><span className="text-[var(--ink-muted)] w-24">{t('lesson.course')}</span><span className="font-medium">Prayer Basics</span></div>
              <div className="flex items-center"><Layers size={14} className="w-6 text-[var(--ink-soft)]"/><span className="text-[var(--ink-muted)] w-24">{t('lesson.chapter')}</span><span className="font-medium">Wudu</span></div>
              <div className="flex items-center"><Clock size={14} className="w-6 text-[var(--ink-soft)]"/><span className="text-[var(--ink-muted)] w-24">{t('lesson.duration')}</span><span className="font-medium">~ 03:18</span></div>
              <div className="flex items-center"><div className="w-6 flex justify-center"><div className="w-2 h-2 rounded-full bg-[var(--status-success-text)]"/></div><span className="text-[var(--ink-muted)] w-24">{t('lesson.status')}</span><span className="font-medium">{status}</span></div>
            </div>
            <div className="bg-[var(--brand-sage-tint)] border border-[var(--brand-sage-soft)] rounded-xl p-4 flex gap-3">
              <CheckCircle2 size={18} className="text-[var(--brand-sage)] mt-0.5"/>
              <div>
                <p className="text-sm font-semibold text-[var(--brand-sage)]">{t('lesson.readyToPublish')}</p>
                <p className="text-xs text-[var(--brand-sage)]/80 mt-1">{t('lesson.readyToPublishDesc')}</p>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
