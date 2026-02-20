import { useState, useMemo } from 'react';
import { Search as SearchIcon, Filter, X, Calendar } from 'lucide-react';
import { useAssetStore, ASSET_TYPES } from '../store/assetStore';
import { useCharacterStore } from '../store/characterStore';
import AssetCard from '../components/AssetCard';
import TagBadge from '../components/TagBadge';
import { collectAllTags, filterAssets, groupByDate } from '../utils';

const TYPE_OPTIONS = [
    { value: 'all', label: '전체' },
    { value: ASSET_TYPES.IMAGE, label: '🖼 이미지' },
    { value: ASSET_TYPES.VIDEO, label: '🎬 영상' },
    { value: ASSET_TYPES.PROMPT, label: '💬 프롬프트' },
    { value: ASSET_TYPES.LINK, label: '🔗 링크' },
];

export default function Search() {
    const { assets } = useAssetStore();
    const { characters } = useCharacterStore();

    const [query, setQuery] = useState('');
    const [filterTags, setFilterTags] = useState([]);
    const [filterType, setFilterType] = useState('all');
    const [filterChar, setFilterChar] = useState('all');
    const [viewMode, setViewMode] = useState('grid'); // grid | timeline

    const allTags = useMemo(() => collectAllTags(assets), [assets]);

    const toggleTag = (t) =>
        setFilterTags((prev) =>
            prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
        );

    const filtered = useMemo(() =>
        filterAssets(assets, { query, tags: filterTags, type: filterType, characterId: filterChar }),
        [assets, query, filterTags, filterType, filterChar]
    );

    const grouped = useMemo(() => groupByDate(filtered), [filtered]);
    const dateKeys = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

    const hasFilters = query || filterTags.length || filterType !== 'all' || filterChar !== 'all';

    return (
        <main className="page">
            <div className="page-header">
                <div>
                    <h1>검색 & 필터</h1>
                    <p>키워드·태그·타입으로 원하는 에셋을 즉시 찾으세요</p>
                </div>
                <div className="tabs" style={{ marginBottom: 0 }}>
                    <button className={`tab${viewMode === 'grid' ? ' active' : ''}`} onClick={() => setViewMode('grid')}>
                        그리드
                    </button>
                    <button className={`tab${viewMode === 'timeline' ? ' active' : ''}`} onClick={() => setViewMode('timeline')}>
                        <Calendar size={13} /> 타임라인
                    </button>
                </div>
            </div>

            {/* Search bar */}
            <div className="search-bar" style={{ maxWidth: '100%', marginBottom: 20 }}>
                <SearchIcon size={18} />
                <input
                    placeholder="키워드 검색 (이름, 태그, 프롬프트 내용...)"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoFocus
                />
                {query && (
                    <button className="btn btn-icon" onClick={() => setQuery('')} style={{ padding: 4, color: 'var(--text-muted)' }}>
                        <X size={14} />
                    </button>
                )}
            </div>

            {/* Filters */}
            <div className="filter-panel">
                <span className="filter-label"><Filter size={12} /> 필터</span>

                {/* Type filter */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {TYPE_OPTIONS.map(({ value, label }) => (
                        <button
                            key={value}
                            className={`tag ${filterType === value ? 'tag-purple' : 'tag-default'}`}
                            onClick={() => setFilterType(value)}
                            style={{ cursor: 'pointer' }}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {/* Character filter */}
                {characters.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                            className={`tag ${filterChar === 'all' ? 'tag-blue' : 'tag-default'}`}
                            onClick={() => setFilterChar('all')}
                            style={{ cursor: 'pointer' }}
                        >
                            전체 캐릭터
                        </button>
                        {characters.map((c) => (
                            <button
                                key={c.id}
                                className={`tag ${filterChar === c.id ? 'tag-blue' : 'tag-default'}`}
                                onClick={() => setFilterChar(c.id)}
                                style={{ cursor: 'pointer' }}
                            >
                                {c.emoji} {c.name}
                            </button>
                        ))}
                    </div>
                )}

                {/* Tag filter */}
                {allTags.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {allTags.map((t) => (
                            <TagBadge
                                key={t}
                                tag={t}
                                onClick={() => toggleTag(t)}
                                active={filterTags.includes(t)}
                            />
                        ))}
                    </div>
                )}

                {/* Clear */}
                {hasFilters && (
                    <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => { setQuery(''); setFilterTags([]); setFilterType('all'); setFilterChar('all'); }}
                    >
                        <X size={13} /> 필터 초기화
                    </button>
                )}
            </div>

            {/* Results count */}
            <div style={{ marginBottom: 20, fontSize: 14, color: 'var(--text-muted)' }}>
                {filtered.length}개 결과
                {hasFilters && <span style={{ color: 'var(--accent)', marginLeft: 8 }}>• 필터 적용됨</span>}
            </div>

            {/* Content */}
            {filtered.length === 0 ? (
                <div className="empty-state">
                    <SearchIcon size={48} />
                    <h3>결과가 없어요</h3>
                    <p>다른 키워드나 태그로 검색해보세요</p>
                </div>
            ) : viewMode === 'grid' ? (
                <div className="masonry-grid">
                    {filtered.map((a) => <AssetCard key={a.id} asset={a} />)}
                </div>
            ) : (
                /* Timeline view */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                    {dateKeys.map((date) => (
                        <div key={date}>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16,
                                fontSize: 14, fontWeight: 700, color: 'var(--accent-bright)',
                            }}>
                                <Calendar size={16} />
                                {date}
                                <span style={{
                                    background: 'var(--accent-glow)',
                                    padding: '2px 8px', borderRadius: 99,
                                    fontSize: 12, color: 'var(--accent)',
                                }}>
                                    {grouped[date].length}개
                                </span>
                                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                            </div>
                            <div className="masonry-grid">
                                {grouped[date].map((a) => <AssetCard key={a.id} asset={a} />)}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
}
