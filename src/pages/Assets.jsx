import { useState } from 'react';
import { FileText, Link as LinkIcon, Plus, X } from 'lucide-react';
import { useAssetStore, ASSET_TYPES } from '../store/assetStore';
import { useCharacterStore } from '../store/characterStore';
import { useUIStore } from '../store/uiStore';
import AssetCard from '../components/AssetCard';
import Dropzone from '../components/Dropzone';
import TagBadge from '../components/TagBadge';
import { readFileAsDataURL, detectType } from '../utils';

const COMMON_TAGS = ['춤', '표정', '의상', '바이럴', '귀여움', '배경', '음악', '릴스', '챌린지', '인스타'];

export default function Assets() {
    const { assets, addAsset } = useAssetStore();
    const { characters } = useCharacterStore();
    const { showToast } = useUIStore();

    const [tab, setTab] = useState('upload');
    const [selectedChar, setSelectedChar] = useState('');
    const [pendingTags, setPendingTags] = useState([]);
    const [tagInput, setTagInput] = useState('');
    const [promptText, setPromptText] = useState('');
    const [linkUrl, setLinkUrl] = useState('');
    const [linkName, setLinkName] = useState('');
    const [filterChar, setFilterChar] = useState('all');

    const addTag = (t) => {
        const clean = t.trim().replace(/^#/, '');
        if (clean && !pendingTags.includes(clean)) setPendingTags([...pendingTags, clean]);
    };

    const handleFileDrop = async (files) => {
        for (const file of files) {
            const dataUrl = await readFileAsDataURL(file);
            const type = detectType(file);
            addAsset({
                characterId: selectedChar || null,
                type,
                name: file.name,
                dataUrl,
                tags: pendingTags,
            });
        }
        showToast(`${files.length}개 파일이 업로드됐어요!`, 'success');
    };

    const handleAddPrompt = () => {
        if (!promptText.trim()) { showToast('프롬프트를 입력해주세요', 'info'); return; }
        addAsset({
            characterId: selectedChar || null,
            type: ASSET_TYPES.PROMPT,
            name: promptText.slice(0, 40) + (promptText.length > 40 ? '...' : ''),
            promptText: promptText.trim(),
            tags: pendingTags,
        });
        setPromptText('');
        showToast('프롬프트가 저장됐어요!', 'success');
    };

    const handleAddLink = () => {
        if (!linkUrl.trim()) { showToast('URL을 입력해주세요', 'info'); return; }
        addAsset({
            characterId: selectedChar || null,
            type: ASSET_TYPES.LINK,
            name: linkName.trim() || linkUrl.trim(),
            url: linkUrl.trim(),
            tags: pendingTags,
        });
        setLinkUrl(''); setLinkName('');
        showToast('링크가 저장됐어요!', 'success');
    };

    const filtered = filterChar === 'all' ? assets : assets.filter((a) => a.characterId === filterChar);

    return (
        <main className="page">
            <div className="page-header">
                <div>
                    <h1>에셋 보관함</h1>
                    <p>이미지, 영상, 프롬프트, 링크를 한 곳에서 관리하세요</p>
                </div>
            </div>

            {/* Upload section */}
            <div style={{
                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-xl)', padding: 28, marginBottom: 36,
            }}>
                <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 20 }}>에셋 업로드</h2>

                {/* Character selector */}
                <div className="form-group">
                    <label className="form-label">캐릭터 연결 (선택)</label>
                    <select className="form-input" value={selectedChar} onChange={(e) => setSelectedChar(e.target.value)}>
                        <option value="">연결 안 함</option>
                        {characters.map((c) => (
                            <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
                        ))}
                    </select>
                </div>

                {/* Tags */}
                <div className="form-group">
                    <label className="form-label">태그 추가</label>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                        {COMMON_TAGS.map((t) => (
                            <button
                                key={t}
                                className={`tag ${pendingTags.includes(t) ? 'tag-purple' : 'tag-default'}`}
                                onClick={() => pendingTags.includes(t)
                                    ? setPendingTags(pendingTags.filter((x) => x !== t))
                                    : addTag(t)
                                }
                                style={{ cursor: 'pointer' }}
                            >
                                #{t}
                            </button>
                        ))}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <input
                            className="form-input"
                            style={{ flex: 1 }}
                            placeholder="커스텀 태그"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') { addTag(tagInput); setTagInput(''); } }}
                        />
                        <button className="btn btn-ghost" onClick={() => { addTag(tagInput); setTagInput(''); }}><Plus size={16} /></button>
                    </div>
                    {pendingTags.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                            {pendingTags.map((t) => (
                                <TagBadge key={t} tag={t} onRemove={(t) => setPendingTags(pendingTags.filter((x) => x !== t))} />
                            ))}
                        </div>
                    )}
                </div>

                {/* Tab selector */}
                <div className="tabs">
                    {[
                        { id: 'upload', label: '📁 파일 업로드' },
                        { id: 'prompt', label: '💬 프롬프트' },
                        { id: 'link', label: '🔗 링크' },
                    ].map(({ id, label }) => (
                        <button key={id} className={`tab${tab === id ? ' active' : ''}`} onClick={() => setTab(id)}>
                            {label}
                        </button>
                    ))}
                </div>

                {tab === 'upload' && (
                    <Dropzone
                        onFiles={handleFileDrop}
                        label="이미지·영상 드래그 or 클릭"
                        hint="jpg, png, mp4, mov, gif 지원"
                    />
                )}

                {tab === 'prompt' && (
                    <div>
                        <textarea
                            className="form-textarea form-input"
                            style={{ minHeight: 100 }}
                            placeholder="Kling, Midjourney, Higgsfield 프롬프트를 붙여넣으세요..."
                            value={promptText}
                            onChange={(e) => setPromptText(e.target.value)}
                        />
                        <button className="btn btn-primary" style={{ marginTop: 10 }} onClick={handleAddPrompt}>
                            <FileText size={15} /> 프롬프트 저장
                        </button>
                    </div>
                )}

                {tab === 'link' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <input
                            className="form-input"
                            placeholder="영상 URL (Kling, Higgsfield, YouTube, etc.)"
                            value={linkUrl}
                            onChange={(e) => setLinkUrl(e.target.value)}
                        />
                        <input
                            className="form-input"
                            placeholder="이름 (선택)"
                            value={linkName}
                            onChange={(e) => setLinkName(e.target.value)}
                        />
                        <button className="btn btn-primary" onClick={handleAddLink}>
                            <LinkIcon size={15} /> 링크 저장
                        </button>
                    </div>
                )}
            </div>

            {/* Gallery */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 className="section-heading">전체 에셋 ({filtered.length}개)</h2>
                <select
                    className="form-input"
                    style={{ width: 'auto' }}
                    value={filterChar}
                    onChange={(e) => setFilterChar(e.target.value)}
                >
                    <option value="all">모든 캐릭터</option>
                    {characters.map((c) => (
                        <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
                    ))}
                </select>
            </div>

            {filtered.length === 0 ? (
                <div className="empty-state">
                    <span style={{ fontSize: 48 }}>📦</span>
                    <h3>에셋이 없어요</h3>
                    <p>위에서 파일을 업로드하거나 프롬프트를 저장해보세요!</p>
                </div>
            ) : (
                <div className="masonry-grid">
                    {filtered.map((a) => <AssetCard key={a.id} asset={a} />)}
                </div>
            )}
        </main>
    );
}
