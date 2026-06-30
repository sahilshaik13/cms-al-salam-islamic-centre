import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { localizedCourseName } from '@/lib/course';
import { localizedName, MEDIA_TYPE_KEYS } from '@/lib/content';
import { localizedCommunityName } from '@/lib/community';
import {
  mediaAssetSrc,
  matchesMediaSearch,
  matchesMediaTab,
  pdfPreviewLabel,
} from '@/lib/media';
import {
  UploadCloud,
  Search,
  SlidersHorizontal,
  Image as ImageIcon,
  Play,
  FileText,
  Music,
  Grid3x3,
  X,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';

const TYPE_BADGE = {
  Image: 'bg-[var(--brand-sage-tint)] text-[var(--brand-sage)]',
  Video: 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]',
  PDF: 'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)]',
  Audio: 'bg-[var(--accent-teal-tint)] text-[var(--accent-teal)]',
};

const TABS = [
  { key: 'All', icon: Grid3x3 },
  { key: 'Images', icon: ImageIcon },
  { key: 'Videos', icon: Play },
  { key: 'PDFs', icon: FileText },
  { key: 'Audio', icon: Music },
];

function MediaThumb({ item, large = false, alt }) {
  const src = mediaAssetSrc(item);
  const height = large ? 'h-full min-h-[140px]' : 'h-32';
  const imageAlt = alt || item.name;

  if (item.type === 'Audio') {
    return (
      <div className={`relative ${height} bg-[var(--surface-container-low)] flex items-center justify-center px-4`}>
        <div className="flex items-center gap-3 w-full max-w-[220px]">
          <div className="w-10 h-10 rounded-full bg-[var(--accent-teal-tint)] text-[var(--accent-teal)] flex items-center justify-center shrink-0">
            <Play size={14} className="ml-0.5" />
          </div>
          <div className="flex gap-0.5 h-8 items-end flex-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <div
                key={i}
                className="w-1 rounded-full bg-[var(--accent-teal)]/35"
                style={{ height: `${18 + Math.sin(i) * 8 + (i % 3) * 6}px` }}
              />
            ))}
          </div>
        </div>
        {item.duration && (
          <span className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            {item.duration}
          </span>
        )}
      </div>
    );
  }

  if (item.type === 'PDF' && !src) {
    return (
      <div className={`relative ${height} bg-[var(--surface-container)] flex items-center justify-center px-4`}>
        <h3 className="font-serif-en text-2xl text-[var(--ink-muted)] text-center leading-tight">
          {pdfPreviewLabel(item.name)}
        </h3>
      </div>
    );
  }

  return (
    <div className={`relative ${height} bg-[var(--surface-container-low)] overflow-hidden`}>
      {src ? (
        <img
          src={src}
          alt={imageAlt}
          className={`w-full h-full ${item.type === 'PDF' ? 'object-contain p-4' : 'object-cover'}`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <ImageIcon size={32} className="text-[var(--ink-soft)]" />
        </div>
      )}
      {item.type === 'Video' && (
        <>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white backdrop-blur-sm">
              <Play size={14} className="ml-0.5" />
            </div>
          </div>
          {item.duration && (
            <span className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
              {item.duration}
            </span>
          )}
        </>
      )}
    </div>
  );
}

function MediaCard({ item, isSelected, onSelect }) {
  const { t, i18n } = useTranslation();
  const displayName = localizedName(item, i18n.language);
  const typeKey = MEDIA_TYPE_KEYS[item.type];
  const typeLabel = typeKey ? t(typeKey) : item.type;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(item)}
      className={`border bg-white rounded-2xl overflow-hidden shadow-sm cursor-pointer flex flex-col transition-all ${
        isSelected
          ? 'border-[var(--brand-pink)] ring-2 ring-[var(--brand-pink)]/20'
          : 'border-[var(--outline)]/50 hover:shadow-md hover:border-[var(--outline-strong)]'
      }`}
    >
      <div className="relative">
        <MediaThumb item={item} alt={displayName} />
        <span
          className={`absolute top-2 left-2 ${TYPE_BADGE[item.type]} text-[10px] font-bold px-2 py-0.5 rounded-md`}
        >
          {typeLabel}
        </span>
      </div>
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div>
          <h4 className="font-bold text-sm leading-snug mb-1 line-clamp-2">{displayName}</h4>
          <p className="text-xs text-[var(--ink-muted)]">
            {item.format} • {item.size} • {item.uploaded}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(item);
          }}
          className={`mt-auto self-end px-4 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
            isSelected
              ? 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] border-[var(--brand-pink)]'
              : 'text-[var(--brand-pink)] border-[var(--outline)] hover:border-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)]'
          }`}
        >
          {t('media.select')}
        </button>
      </div>
    </div>
  );
}

function SelectedAssetPanel({ selected, onClose }) {
  const { t, i18n } = useTranslation();
  if (!selected) return null;
  const displayName = localizedName(selected, i18n.language);
  const typeKey = MEDIA_TYPE_KEYS[selected.type];
  const typeLabel = typeKey ? t(typeKey) : selected.type;

  return (
    <div className="card-soft p-6 sticky top-6">
      <div className="flex justify-between items-start mb-4">
        <h3 className="font-bold text-base">{t('media.selected')}</h3>
        <button type="button" onClick={onClose} aria-label={t('common.cancel')}>
          <X size={16} className="text-[var(--ink-soft)] hover:text-[var(--ink)]" />
        </button>
      </div>

      <div className="rounded-xl overflow-hidden mb-4 border border-[var(--outline)] bg-[var(--surface-container-low)]">
        <MediaThumb item={selected} large alt={displayName} />
      </div>

      <h4 className="font-bold mb-3 leading-snug">{displayName}</h4>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`pill !text-[10px] ${TYPE_BADGE[selected.type]}`}>{typeLabel}</span>
        <span className="pill pill-neutral !text-[10px]">
          {selected.format} • {selected.size}
        </span>
      </div>

      <div className="space-y-2.5 text-sm mb-5 border-t border-[var(--outline)] pt-4">
        {selected.dimensions && (
          <div className="flex justify-between gap-4">
            <span className="text-[var(--ink-muted)]">{t('media.dimensions')}</span>
            <span className="font-medium text-right">{selected.dimensions}</span>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <span className="text-[var(--ink-muted)]">{t('media.uploaded')}</span>
          <span className="font-medium text-right">{selected.uploaded}</span>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-[var(--brand-pink)] border border-[var(--brand-pink-soft)] hover:bg-[var(--brand-pink-tint)]"
        >
          <RefreshCw size={12} /> {t('media.replace')}
        </button>
        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-[var(--brand-pink)] border border-[var(--brand-pink-soft)] hover:bg-[var(--brand-pink-tint)]"
        >
          <Trash2 size={12} /> {t('media.remove')}
        </button>
      </div>
    </div>
  );
}

export default function MediaPickerPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const [searchParams] = useSearchParams();
  const communityId = searchParams.get('community') || 'c-new-muslims';
  const courseId = searchParams.get('course') || 'co-prayer-basics';

  const { data: media = [] } = useSWR('media', api.media);
  const { data: community } = useSWR(['community', communityId], () => api.community(communityId));
  const { data: course } = useSWR(['course', courseId], () => api.course(courseId));

  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('All');
  const [selected, setSelected] = useState(null);

  React.useEffect(() => {
    if (media.length && !selected) setSelected(media[0]);
  }, [media, selected]);

  const filtered = useMemo(
    () => media.filter((m) => matchesMediaTab(m, tab)).filter((m) => matchesMediaSearch(m, search, i18n.language)),
    [media, tab, search, i18n.language]
  );

  const communityName = community
    ? localizedCommunityName(community, i18n.language)
    : t('common.loading');
  const courseName = course ? localizedCourseName(course, i18n.language) : t('common.loading');

  return (
    <div className={isMobile ? 'px-4 py-5 pb-24' : 'academy-page-wide shell-lg:max-w-[1400px]'} data-testid="media-picker">
      {!isMobile && (
        <Breadcrumb
          items={[
            { label: t('nav.communities'), to: '/academy/communities' },
            { label: communityName, to: `/academy/communities/${communityId}` },
            {
              label: courseName,
              to: `/academy/communities/${communityId}/courses/${courseId}`,
            },
            { label: t('media.title') },
          ]}
        />
      )}

      <div className={`flex justify-between items-start gap-4 ${isMobile ? 'mt-2' : 'mt-6'} mb-6`}>
        <div>
          <h1 className={`font-bold ${isMobile ? 'text-xl' : 'academy-title'} mb-1`}>{t('media.title')}</h1>
          <p className={`text-[var(--ink-muted)] ${isMobile ? 'text-xs' : 'text-sm'}`}>
            {t('media.subtitle')}
          </p>
        </div>
        <button type="button" className="btn-wine shrink-0 !px-5 !py-2.5">
          <UploadCloud size={16} /> {t('media.upload')}
        </button>
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <div className="border-2 border-dashed border-[var(--accent-blue-soft)] bg-[var(--accent-blue-tint)]/25 rounded-2xl p-8 flex flex-col items-center mb-6 text-center">
            <div className="w-14 h-14 rounded-full bg-white/80 flex items-center justify-center mb-4 shadow-sm">
              <UploadCloud size={28} className="text-[var(--accent-blue)]" />
            </div>
            <h3 className="text-lg font-bold mb-1">{t('media.dragDrop')}</h3>
            <p className="text-[var(--ink-soft)] text-sm mb-1">{t('media.dragDropAlt')}</p>
            <p className="text-[var(--ink-soft)] text-xs">{t('media.supportedFormats')}</p>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
            <div className="flex bg-white border border-[var(--outline)] rounded-xl p-1 overflow-x-auto scrollbar-hide">
              {TABS.map(({ key, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                    tab === key
                      ? 'bg-[var(--brand-sage-tint)] text-[var(--brand-sage)]'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--surface-container-low)]'
                  }`}
                >
                  <Icon size={14} />
                  {t(`media.${key.toLowerCase()}`)}
                </button>
              ))}
            </div>

            <div className="flex gap-2 shrink-0">
              <div className="relative flex-1 lg:flex-none">
                <Search
                  size={16}
                  className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('media.searchPlaceholder')}
                  className="input-field ltr:pl-9 rtl:pr-9 w-full lg:!w-64"
                />
              </div>
              <button
                type="button"
                className="btn-outline-soft !px-3"
                aria-label={t('common.filter')}
              >
                <SlidersHorizontal size={16} />
              </button>
            </div>
          </div>

          <FadeIn delay={0.08} className="grid grid-cols-1 sm:grid-cols-2 shell-lg:grid-cols-3 2xl:grid-cols-4 gap-4">
            {filtered.map((m) => (
              <MediaCard
                key={m.id}
                item={m}
                onSelect={setSelected}
                isSelected={selected?.id === m.id}
              />
            ))}
          </FadeIn>

          {!filtered.length && (
            <p className="text-center text-sm text-[var(--ink-muted)] py-10">{t('common.noResults')}</p>
          )}
        </div>

        {selected && (
          <FadeIn delay={0.12} className={isMobile ? 'w-full' : 'w-[320px] shrink-0'}>
            <SelectedAssetPanel selected={selected} onClose={() => setSelected(null)} />
          </FadeIn>
        )}
      </div>
    </div>
  );
}
