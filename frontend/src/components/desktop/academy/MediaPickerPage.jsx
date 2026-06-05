import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { UploadCloud, Search, SlidersHorizontal, Image as ImageIcon, Play, FileText, Music, Grid3x3, ArrowRight, X, RefreshCw, Trash2 } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';

const TYPE_BADGE = {
  Image: 'bg-[var(--brand-sage-tint)] text-[var(--brand-sage)]',
  Video: 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]',
  PDF:   'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)]',
  Audio: 'bg-[var(--accent-teal-tint)] text-[var(--accent-teal)]',
};

const Card = ({ m, onSelect, isSelected }) => {
  const { t } = useTranslation();
  return (
    <div onClick={() => onSelect(m)} className={`border bg-white rounded-2xl overflow-hidden shadow-sm cursor-pointer flex flex-col group relative ${isSelected ? 'border-[var(--brand-pink)] ring-2 ring-[var(--brand-pink)] ring-offset-2' : 'border-[var(--outline)]/40 hover:shadow-md'} transition-all`}>
      <div className="relative h-32 bg-[var(--surface-container-low)] flex-shrink-0 flex items-center justify-center">
        {m.thumb ? <img src={m.thumb} alt={m.name} className="w-full h-full object-cover"/> :
          m.type === 'PDF' ? <div className="text-center"><h3 className="font-serif-en text-2xl text-[var(--ink-muted)]">{m.name.split(' ')[0]}</h3></div> :
          m.type === 'Audio' ? <div className="flex items-center gap-2 px-4"><div className="w-10 h-10 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center"><Play size={14}/></div><div className="flex gap-0.5 h-6 items-center">{[1,2,3,4,5,6,7,8].map(i=><div key={i} className="w-1 bg-[var(--ink-soft)]/40 rounded-full" style={{height: `${20+Math.sin(i)*10+i*4}%`}}/>)}</div></div> :
          <ImageIcon size={32} className="text-[var(--ink-soft)]"/>}
        <span className={`absolute top-2 left-2 ${TYPE_BADGE[m.type]} text-xs font-bold px-2 py-1 rounded-lg`}>{m.type}</span>
        {m.type === 'Video' && (
          <>
            <div className="absolute inset-0 flex items-center justify-center"><div className="w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white backdrop-blur-sm"><Play size={14} className="ml-0.5"/></div></div>
            <span className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">{m.duration}</span>
          </>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h4 className="font-bold text-sm truncate mb-1">{m.name}</h4>
        <div className="text-xs text-[var(--ink-muted)] mb-3 flex items-center gap-1.5">
          <span>{m.format}</span><span>•</span><span>{m.size}</span><span>•</span><span>{m.uploaded}</span>
        </div>
        <button className={`mt-auto self-end px-4 py-1.5 rounded-lg text-sm font-semibold border ${isSelected ? 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] border-[var(--brand-pink)]' : 'text-[var(--brand-pink)] border-[var(--outline)] hover:border-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)]'}`}>{t('media.select')}</button>
      </div>
    </div>
  );
};

export default function MediaPickerPage() {
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { data: media = [] } = useSWR('media', api.media);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('All');
  const [selected, setSelected] = useState(null);

  React.useEffect(() => { if (media.length && !selected) setSelected(media[0]); }, [media]);

  const filtered = media
    .filter(m => tab === 'All' || m.type === tab.replace(/s$/, ''))
    .filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className={isMobile ? 'px-4 py-5' : 'p-8'} data-testid="media-picker">
      {!isMobile && (
        <Breadcrumb items={[
          { label: t('nav.content'), to: '/academy/content' },
          { label: t('media.title') },
        ]}/>
      )}
      <div className="flex justify-between items-end mt-4 mb-6">
        <div>
          <h1 className={`font-bold ${isMobile ? 'text-lg' : 'text-2xl tracking-[0.16em] uppercase font-display'}`}>{t('media.title')}</h1>
          <p className={`text-[var(--ink-muted)] ${isMobile ? 'text-xs' : ''}`}>{t('media.subtitle')}</p>
        </div>
        <button className="btn-primary !rounded-xl"><UploadCloud size={16}/> {t('media.upload')}</button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          <div className="border-2 border-dashed border-[var(--accent-blue-soft)] bg-[var(--accent-blue-tint)]/30 rounded-2xl p-6 lg:p-8 flex flex-col items-center mb-6 text-center">
            <UploadCloud size={36} className="text-[var(--accent-blue)] mb-3"/>
            <h3 className="text-lg font-bold mb-1">{t('media.dragDrop')}</h3>
            <p className="text-[var(--ink-soft)] text-sm mb-2">{t('media.dragDropAlt')}</p>
            <p className="text-[var(--ink-soft)] text-xs">{t('media.supportedFormats')}</p>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
            <div className="flex bg-white border border-[var(--outline)] rounded-xl p-1 overflow-x-auto scrollbar-hide">
              {['All', 'Images', 'Videos', 'PDFs', 'Audio'].map(tk => (
                <button key={tk} onClick={() => setTab(tk)} className={`px-4 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap ${tab === tk ? 'bg-[var(--brand-sage-tint)] text-[var(--brand-sage)]' : 'text-[var(--ink-muted)] hover:bg-[var(--surface-container-low)]'}`}>{t(`media.${tk.toLowerCase()}`)}</button>
              ))}
            </div>
            <div className="flex gap-3">
              <div className="relative">
                <Search size={16} className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"/>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t('common.search')+'…'} className="input-field ltr:pl-9 rtl:pr-9 !w-64"/>
              </div>
              <button className="btn-outline-soft !text-xs"><SlidersHorizontal size={12}/> {t('common.filter')}</button>
            </div>
          </div>

          <FadeIn delay={0.1} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
            {filtered.map(m => <Card key={m.id} m={m} onSelect={setSelected} isSelected={selected?.id === m.id}/>)}
          </FadeIn>
        </div>

        {selected && !isMobile && (
          <FadeIn delay={0.15} className="w-80 shrink-0">
            <div className="card-soft p-6 sticky top-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold">{t('media.selected')}</h3>
                <button onClick={() => setSelected(null)}><X size={16} className="text-[var(--ink-soft)]"/></button>
              </div>
              <div className="aspect-video rounded-xl overflow-hidden mb-4 bg-[var(--surface-container)]">
                {selected.thumb ? <img src={selected.thumb} alt={selected.name} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center"><ImageIcon size={36} className="text-[var(--ink-soft)]"/></div>}
              </div>
              <h4 className="font-bold mb-2">{selected.name}</h4>
              <div className="flex gap-2 mb-4">
                <span className={`pill ${TYPE_BADGE[selected.type]}`}>{selected.type}</span>
                <span className="pill pill-neutral">{selected.format}</span>
                <span className="pill pill-neutral">{selected.size}</span>
              </div>
              <div className="space-y-2 text-sm mb-5">
                {selected.dimensions && <div className="flex justify-between"><span className="text-[var(--ink-muted)]">{t('media.dimensions')}</span><span className="font-medium">{selected.dimensions}</span></div>}
                <div className="flex justify-between"><span className="text-[var(--ink-muted)]">{t('media.uploaded')}</span><span className="font-medium">{selected.uploaded}</span></div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[var(--accent-teal)] border border-[var(--accent-teal-soft)] hover:bg-[var(--accent-teal-tint)]"><RefreshCw size={11}/> {t('media.replace')}</button>
                <button className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[var(--brand-pink)] border border-[var(--brand-pink-soft)] hover:bg-[var(--brand-pink-tint)]"><Trash2 size={11}/> {t('media.remove')}</button>
              </div>
            </div>
          </FadeIn>
        )}
      </div>
    </div>
  );
}
