import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, FolderOpen, Copy, Download } from 'lucide-react';
import { useCharacterStore } from '../store/characterStore';
import { useAssetStore } from '../store/assetStore';
import { useUIStore } from '../store/uiStore';
import CharacterModal from '../components/CharacterModal';
import AssetCard from '../components/AssetCard';
import TagBadge from '../components/TagBadge';
import Dropzone from '../components/Dropzone';
import { readFileAsDataURL, detectType, copyToClipboard } from '../utils';

export default function Characters() {
    const [params] = useSearchParams();
    const { characters, deleteCharacter } = useCharacterStore();
    const { assets, addAsset } = useAssetStore();
    const { showToast } = useUIStore();

    const [showCreate, setShowCreate] = useState(false);
    const [editId, setEditId] = useState(null);
    const [selectedId, setSelectedId] = useState(params.get('id') || null);

    useEffect(() => {
        const id = params.get('id');
        if (id) setSelectedId(id);
    }, [params]);

    const selected = characters.find((c) => c.id === selectedId);
    const charAssets = selected ? assets.filter((a) => a.characterId === selectedId) : [];

    const handleFileDrop = async (files) => {
        if (!selectedId) { showToast('먼저 캐릭터를 선택해주세요', 'info'); return; }
        for (const file of files) {
            const dataUrl = await readFileAsDataURL(file);
            const type = detectType(file);
            addAsset({ characterId: selectedId, type, name: file.name, dataUrl });
        }
        showToast(`${files.length}개 에셋이 추가됐어요!`, 'success');
    };

    const handleCopyPrompt = async () => {
        if (!selected?.promptTemplate) return;
        await copyToClipboard(selected.promptTemplate);
        showToast('프롬프트가 복사됐어요!', 'success');
    };

    const exportZip = () => showToast('ZIP 내보내기는 곧 지원됩니다!', 'info');

    return (
        <div style={{ display: 'flex', gap: 0, minHeight: '100vh' }}>
            {/* Left: character list */}
            <aside style={{
                width: 280, flexShrink: 0,
                borderRight: '1px solid var(--border)',
                padding: '32px 16px',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <h2 style={{ fontSize: 18, fontWeight: 800 }}>캐릭터</h2>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>
                        <Plus size={14} /> 추가
                    </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {characters.map((c) => {
                        const cnt = assets.filter((a) => a.characterId === c.id).length;
                        return (
                            <button
                                key={c.id}
                                onClick={() => setSelectedId(c.id)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                                    borderRadius: 'var(--radius-md)',
                                    background: selectedId === c.id ? 'var(--accent-glow)' : 'transparent',
                                    border: `1px solid ${selectedId === c.id ? 'var(--accent)' : 'transparent'}`,
                                    color: selectedId === c.id ? 'var(--accent-bright)' : 'var(--text-secondary)',
                                    textAlign: 'left', width: '100%', cursor: 'pointer',
                                    transition: 'all var(--transition)',
                                }}
                                onMouseEnter={(e) => { if (selectedId !== c.id) e.currentTarget.style.background = 'var(--bg-card-hover)'; }}
                                onMouseLeave={(e) => { if (selectedId !== c.id) e.currentTarget.style.background = 'transparent'; }}
                            >
                                <span style={{ fontSize: 24, flexShrink: 0 }}>{c.emoji}</span>
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{cnt}개 에셋</div>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {characters.length === 0 && (
                    <div className="empty-state" style={{ padding: '40px 16px' }}>
                        <p>아직 캐릭터가 없어요</p>
                        <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>
                            <Plus size={13} /> 첫 캐릭터 만들기
                        </button>
                    </div>
                )}
            </aside>

            {/* Right: detail */}
            <main className="page" style={{ paddingLeft: 32 }}>
                {!selected ? (
                    <div className="empty-state" style={{ marginTop: 80 }}>
                        <span style={{ fontSize: 64 }}>👈</span>
                        <h3>캐릭터를 선택해주세요</h3>
                        <p>왼쪽에서 캐릭터를 선택하거나 새로 만들어보세요</p>
                    </div>
                ) : (
                    <>
                        {/* Character header */}
                        <div style={{
                            background: 'linear-gradient(135deg, var(--accent-glow), var(--accent2-glow))',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-xl)',
                            padding: '28px 32px',
                            marginBottom: 32,
                            display: 'flex',
                            gap: 24,
                            alignItems: 'flex-start',
                        }}>
                            {/* avatar */}
                            <div style={{
                                fontSize: selected.referenceImages?.[0] ? 0 : 52,
                                width: 96, height: 96, borderRadius: 'var(--radius-lg)',
                                background: 'var(--bg-elevated)',
                                border: '2px solid var(--border)',
                                overflow: 'hidden',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                {selected.referenceImages?.[0]
                                    ? <img src={selected.referenceImages[0]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    : selected.emoji}
                            </div>

                            <div style={{ flex: 1 }}>
                                <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>
                                    {selected.emoji} {selected.name}
                                </h1>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                                    {(selected.tags || []).map((t) => <TagBadge key={t} tag={t} />)}
                                </div>
                                {selected.promptTemplate && (
                                    <div className="prompt-block" style={{ position: 'relative', maxWidth: 480, fontSize: 12 }}>
                                        {selected.promptTemplate}
                                        <button
                                            className="btn btn-ghost btn-icon btn-sm prompt-copy-btn"
                                            onClick={handleCopyPrompt}
                                        ><Copy size={12} /></button>
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                                <button className="btn btn-ghost btn-sm" onClick={() => { setEditId(selected.id); }}>
                                    <Pencil size={14} /> 수정
                                </button>
                                <button className="btn btn-ghost btn-sm" onClick={exportZip}>
                                    <Download size={14} /> ZIP
                                </button>
                                <button className="btn btn-danger btn-sm" onClick={() => { deleteCharacter(selected.id); setSelectedId(null); }}>
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>

                        {/* Reference images */}
                        {selected.referenceImages?.length > 0 && (
                            <>
                                <h2 className="section-heading">참조 이미지</h2>
                                <div style={{ display: 'flex', gap: 10, marginBottom: 32, flexWrap: 'wrap' }}>
                                    {selected.referenceImages.map((src, i) => (
                                        <img
                                            key={i}
                                            src={src}
                                            style={{
                                                width: 80, height: 80, borderRadius: 12, objectFit: 'cover',
                                                border: '2px solid var(--border)', cursor: 'pointer',
                                                transition: 'border-color var(--transition)',
                                            }}
                                            onMouseEnter={(e) => e.target.style.borderColor = 'var(--accent)'}
                                            onMouseLeave={(e) => e.target.style.borderColor = 'var(--border)'}
                                        />
                                    ))}
                                </div>
                            </>
                        )}

                        {/* Upload */}
                        <h2 className="section-heading">에셋 업로드</h2>
                        <div style={{ marginBottom: 32 }}>
                            <Dropzone onFiles={handleFileDrop} />
                        </div>

                        {/* Assets */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                            <h2 className="section-heading">에셋 ({charAssets.length}개)</h2>
                        </div>
                        {charAssets.length === 0 ? (
                            <div className="empty-state">
                                <FolderOpen size={40} />
                                <p>아직 에셋이 없어요. 위에서 업로드해보세요!</p>
                            </div>
                        ) : (
                            <div className="masonry-grid">
                                {charAssets.map((a) => <AssetCard key={a.id} asset={a} />)}
                            </div>
                        )}
                    </>
                )}
            </main>

            {showCreate && <CharacterModal onClose={() => setShowCreate(false)} />}
            {editId && <CharacterModal editId={editId} onClose={() => setEditId(null)} />}
        </div>
    );
}
