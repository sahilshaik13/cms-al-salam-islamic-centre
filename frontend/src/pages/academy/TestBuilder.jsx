import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { Save, Send, ChevronDown, Plus, Trash2, GripVertical, Circle, CheckCircle2, Type, AlignLeft, ListChecks, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';

const QUESTION_TYPES = ['Multiple Choice', 'Short Answer', 'Long Answer', 'Matching', 'True / False'];

export default function TestBuilderPage() {
  const { testId } = useParams();
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { data: test } = useSWR(testId !== 'new' ? ['test', testId] : null, () => api.test(testId));
  const [title, setTitle] = useState(test?.name || 'Wudu Quiz');
  const [desc, setDesc] = useState(test?.description || 'Understanding the steps and conditions of wudu.');
  const [questions, setQuestions] = useState(test?.questions || [
    { id: 'q1', type: 'Multiple Choice', text: 'What is the first step before making wudu?', points: 2, required: true, options: [{id:'a',text:'Make the intention (Niyyah)',correct:true},{id:'b',text:'Wash the face'},{id:'c',text:'Wash the hands'},{id:'d',text:'Wash the feet'}] },
    { id: 'q2', type: 'Short Answer', text: 'List the three things that break wudu.', points: 3, required: true },
    { id: 'q3', type: 'Matching', text: 'Match the pillars of wudu with the correct action.', points: 2, required: true },
  ]);

  React.useEffect(() => {
    if (test) {
      setTitle(test.name);
      setDesc(test.description || '');
      if (test.questions?.length) setQuestions(test.questions);
    }
  }, [test]);

  const updateQ = (id, patch) => setQuestions(qs => qs.map(q => q.id === id ? { ...q, ...patch } : q));
  const addQ = () => setQuestions(qs => [...qs, { id: 'q'+(qs.length+1), type: 'Multiple Choice', text: '', points: 1, required: true, options: [{id:'a',text:''},{id:'b',text:''}] }]);
  const delQ = (id) => setQuestions(qs => qs.filter(q => q.id !== id));

  return (
    <div className={isMobile ? 'pb-6' : 'p-8 max-w-6xl mx-auto'} data-testid="test-builder">
      <div className={`flex justify-between items-start mb-6 ${isMobile ? 'px-4 pt-4' : ''}`}>
        <div>
          <h1 className={isMobile ? 'text-lg font-bold' : 'text-2xl font-bold mb-1'}>{t('builder.title')}</h1>
        </div>
        <div className="flex gap-2">
          <button className="btn-outline-soft !text-xs"><Save size={12}/> {!isMobile && t('common.saveDraft')}</button>
          <button className="btn-wine !text-xs"><Send size={12}/> {!isMobile && t('common.publish')}</button>
        </div>
      </div>

      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${isMobile ? 'px-4' : ''}`}>
        <FadeIn delay={0.05} className="lg:col-span-2 space-y-5">
          {/* Title + Desc */}
          <div className="card-soft p-5">
            <label className="block text-sm font-semibold mb-1">{t('builder.testTitle')} <span className="text-[var(--brand-pink)]">*</span></label>
            <input value={title} onChange={e=>setTitle(e.target.value)} className="input-field mb-4"/>
            <label className="block text-sm font-semibold mb-1">{t('builder.descriptionOptional')}</label>
            <textarea value={desc} onChange={e=>setDesc(e.target.value)} placeholder={t('builder.descPlaceholder')} className="input-field resize-none h-20"/>
          </div>

          {/* Questions */}
          {questions.map((q, i) => (
            <div key={q.id} className="card-soft p-5">
              <div className="flex items-start gap-3 mb-4">
                <button className="text-[var(--outline-strong)] mt-1 cursor-grab"><GripVertical size={16}/></button>
                <span className="w-7 h-7 rounded-full bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] font-bold text-sm flex items-center justify-center shrink-0">{i+1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-3 flex-wrap">
                    <div className="relative">
                      <select value={q.type} onChange={e=>updateQ(q.id,{type:e.target.value})} className="input-field !py-1.5 !pl-3 !pr-8 !text-xs appearance-none">
                        {QUESTION_TYPES.map(qt => <option key={qt}>{qt}</option>)}
                      </select>
                      <ChevronDown size={12} className="absolute top-1/2 -translate-y-1/2 right-2 text-[var(--ink-soft)] pointer-events-none"/>
                    </div>
                    <span className="text-xs text-[var(--ink-muted)]">{t('builder.points')}:</span>
                    <input type="number" value={q.points} onChange={e=>updateQ(q.id,{points:parseInt(e.target.value)||0})} className="input-field !w-16 !py-1 !text-xs"/>
                    <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={q.required} onChange={e=>updateQ(q.id,{required:e.target.checked})}/> {t('builder.required')}</label>
                  </div>
                  <input value={q.text} onChange={e=>updateQ(q.id,{text:e.target.value})} placeholder="Question text…" className="input-field mb-3 font-medium"/>

                  {q.type === 'Multiple Choice' && (
                    <div className="space-y-2">
                      {(q.options||[]).map((opt, oi) => (
                        <div key={opt.id} className="flex items-center gap-3">
                          <button onClick={() => updateQ(q.id, { options: q.options.map((o,j)=>({...o, correct: j===oi})) })} className="shrink-0">
                            {opt.correct ? <CheckCircle2 size={18} className="text-[var(--brand-sage)]"/> : <Circle size={18} className="text-[var(--ink-soft)]"/>}
                          </button>
                          <input value={opt.text} onChange={e=>updateQ(q.id,{options:q.options.map((o,j)=>j===oi?{...o,text:e.target.value}:o)})} className="input-field !py-1.5 text-sm flex-1"/>
                          {opt.correct && <span className="pill pill-success !text-[10px]">{t('builder.correct')}</span>}
                        </div>
                      ))}
                      <button onClick={() => updateQ(q.id, { options: [...(q.options||[]), {id:'o'+Date.now(), text:''}] })} className="text-xs text-[var(--brand-pink)] font-semibold inline-flex items-center gap-1 mt-2"><Plus size={11}/> {t('builder.addOption')}</button>
                    </div>
                  )}
                  {q.type === 'Short Answer' && <input disabled placeholder={t('builder.shortAnswerText')} className="input-field !text-sm bg-[var(--surface-container-low)]"/>}
                  {q.type === 'Long Answer' && <textarea disabled placeholder={t('builder.longAnswerText')} className="input-field resize-none h-20 bg-[var(--surface-container-low)]"/>}
                </div>
                <button onClick={() => delQ(q.id)} className="text-[var(--ink-soft)] hover:text-[var(--brand-pink)]"><Trash2 size={14}/></button>
              </div>
            </div>
          ))}

          <button onClick={addQ} className="w-full py-4 border-2 border-dashed border-[var(--outline)] rounded-2xl text-[var(--brand-pink)] font-semibold flex items-center justify-center gap-2 hover:bg-[var(--brand-pink-tint)]/40"><Plus size={16}/> {t('builder.addQuestion')}</button>
        </FadeIn>

        <FadeIn delay={0.15} className="space-y-5">
          <div className="card-soft p-5">
            <h3 className="font-bold mb-4">{t('builder.settings')}</h3>
            <div className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">{t('builder.gradingType')}</label>
                <select className="input-field text-sm"><option>Auto-graded</option><option>Manual</option></select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t('builder.attachTo')}</label>
                <select className="input-field text-sm"><option>Chapter: Wudu</option></select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t('builder.passingMark')}</label>
                <input type="number" defaultValue={70} className="input-field text-sm"/>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t('builder.retakes')}</label>
                <input type="number" defaultValue={2} className="input-field text-sm"/>
              </div>
              <label className="flex items-start gap-2 text-xs">
                <input type="checkbox" defaultChecked className="mt-0.5"/>
                <div><div className="font-semibold">{t('builder.teacherComments')}</div><div className="text-[var(--ink-muted)]">{t('builder.teacherCommentsDesc')}</div></div>
              </label>
            </div>
          </div>

          <div className="card-soft p-5">
            <h3 className="font-bold mb-3">{t('builder.publishStatus')}</h3>
            <div className="space-y-2 text-sm">
              {['Published', 'Draft', 'Scheduled'].map(s => (
                <label key={s} className="flex items-center gap-2"><input type="radio" name="pubst" defaultChecked={s==='Published'}/> {s}</label>
              ))}
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
