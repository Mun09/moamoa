import { useState } from 'react';
import {
    X, Download, Copy, Trash2, Pencil, Plus, Check,
    Image as ImgIcon, Video, FileText, Link as LinkIcon,
    ChevronLeft, ChevronRight, ExternalLink
} from 'lucide-react';
import { useAssetStore } from '../store/assetStore';
import { useUIStore } from '../store/uiStore';
import TagBadge from './TagBadge';
import { copyToClipboard } from '../utils';

const COMMON_TAGS = ['춤', '표정', '의상', '바이럴', '귀여움', '배경', '음악', '릴스', '챌린지', '인스타'];

const TYPE_LABEL = {
    image: '이미지',
    video: '영상',
    prompt: '프롬프트',
    link: '링크',
};

export default function AssetDetailModal({ asset, allAssets = [], onClose }) {
    const { updateAsset, deleteAsset } = useAssetStore();
    const { showToast } = useUIStore();

    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(asset.name);
    const [editTags, setEditTags] = useState(asset.tags || []);
    const [editPrompt, setEditPrompt] = useState(asset.promptText || '');
    const [editUrl, setEditUrl] = useState(asset.url || '');
    const [tagInput, setTagInput] = useState('');

    // Navigation within same character's assets
    const navAssets = allAssets.filter((a) => a.type === asset.type || true);
    const currentIdx = navAssets.findIndex((a) => a.id === asset.id);
    const prevAsset = currentIdx > 0 ? navAssets[currentIdx - 1] : null;
    const nextAsset = currentIdx < navAssets.length - 1 ? navAssets[currentIdx + 1] : null;

    const handleSave = () => {
        updateAsset(asset.id, {
            name: editName.trim() || asset.name,
            tags: editTags,
            promptText: editPrompt || undefined,
            url: editUrl || undefined,
        });
        showToast('에셋이 수정됐어요!', 'success');
        setIsEditing(false);
    };

    const handleDelete = () => {
        deleteAsset(asset.id);
        showToast('에셋을 삭제했어요', 'info');
        onClose();
    };

    const addTag = (t) => {
        const clean = t.trim().replace(/^#/, '');
        if (clean && !editTags.includes(clean)) setEditTags([...editTags, clean]);
        setTagInput('');
    };

    const handleCopy = async () => {
        await copyToClipboard(asset.promptText || asset.url || asset.name);
        showToast('클립보드에 복사됐어요!', 'success');
    };

    const handleDownload = () => {
        if (!asset.dataUrl) return;
        const a = document.createElement('a');
        a.href = asset.dataUrl;
        a.download = asset.name;
        a.click();
    };

    return (
        <div
            className="modal-overlay"
            style={{ padding: 24 }}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-xl)',
                width: '100%',
                maxWidth: 900,
                maxHeight: '92vh',
                display: 'flex',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-glow), var(--shadow-card)',
                animation: 'slideUp 0.2s cubic-bezier(0.4,0,0.2,1)',
            }}>

                {/* ─── Left: Media Preview ─── */}
                <div style={{
                    flex: '0 0 55%',
                    background: 'var(--bg-base)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    minHeight: 400,
                }}>
                    {asset.type === 'image' && asset.dataUrl && (
                        <img
                            src={asset.dataUrl}
                            alt={asset.name}
                            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                        />
                    )}
                    {asset.type === 'video' && asset.dataUrl && (
                        <video
                            src={asset.dataUrl}
                            controls
                            autoPlay
                            loop
                            style={{ maxWidth: '100%', maxHeight: '100%' }}
                        />
                    )}
                    {asset.type === 'prompt' && (
                        <div style={{ padding: 32, width: '100%' }}>
                            <div style={{
                                fontFamily: 'Courier New, monospace',
                                fontSize: 14,
                                lineHeight: 1.8,
                                color: 'var(--accent-bright)',
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-all',
                            }}>
                                {asset.promptText || '(내용 없음)'}
                            </div>
                        </div>
                    )}
                    {asset.type === 'link' && (
                        <div style={{
                            padding: 32, textAlign: 'center',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16,
                        }}>
                            <LinkIcon size={48} style={{ color: 'var(--accent3)', opacity: 0.5 }} />
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
                                {asset.url}
                            </span>
                            {asset.url && (
                                <a href={asset.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                                    <ExternalLink size={14} /> 링크 열기
                                </a>
                            )}
                        </div>
                    )}

                    {/* Nav arrows */}
                    {prevAsset && (
                        <button
                            onClick={() => { onClose(); /* parent handles navigation */ }}
                            style={{
                                position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                                background: 'rgba(0,0,0,0.5)', border: '1px solid var(--border)',
                                borderRadius: 8, padding: 8, color: 'white', cursor: 'pointer',
                                display: 'none', // hidden for now, parent can control
                            }}
                        >
                            <ChevronLeft size={20} />
                        </button>
                    )}

                    {/* Type badge */}
                    <div style={{
                        position: 'absolute', top: 12, left: 12,
                        background: 'rgba(0,0,0,0.6)', border: '1px solid var(--border)',
                        borderRadius: 6, padding: '4px 10px',
                        fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)',
                        backdropFilter: 'blur(8px)',
                    }}>
                        {TYPE_LABEL[asset.type] || asset.type}
                    </div>
                </div>

                {/* ─── Right: Info & Edit ─── */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}>
                    {/* Header */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '20px 24px',
                        borderBottom: '1px solid var(--border)',
                        flexShrink: 0,
                    }}>
                        <div style={{ display: 'flex', gap: 8 }}>
                            {!isEditing ? (
                                <button className="btn btn-ghost btn-sm" onClick={() => setIsEditing(true)}>
                                    <Pencil size={13} /> 수정
                                </button>
                            ) : (
                                <button className="btn btn-primary btn-sm" onClick={handleSave}>
                                    <Check size={13} /> 저장
                                </button>
                            )}
                            <button className="btn btn-danger btn-sm" onClick={handleDelete}>
                                <Trash2 size={13} /> 삭제
                            </button>
                        </div>
                        <button className="btn btn-ghost btn-icon" onClick={isEditing ? () => setIsEditing(false) : onClose}>
                            <X size={18} />
                        </button>
                    </div>

                    {/* Scrollable body */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

                        {/* Name */}
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
                                에셋 이름
                            </div>
                            {isEditing ? (
                                <input
                                    className="form-input"
                                    style={{ width: '100%' }}
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                />
                            ) : (
                                <div style={{ fontSize: 16, fontWeight: 700 }}>{asset.name}</div>
                            )}
                        </div>

                        {/* Meta */}
                        <div style={{
                            display: 'flex', gap: 16, marginBottom: 20,
                            fontSize: 12, color: 'var(--text-muted)',
                        }}>
                            <span>📅 {asset.date}</span>
                            <span style={{ color: 'var(--accent)' }}>🏷 {asset.version}</span>
                        </div>

                        {/* Tags */}
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
                                태그
                            </div>
                            {isEditing ? (
                                <>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                                        {COMMON_TAGS.map((t) => (
                                            <button
                                                key={t}
                                                className={`tag ${editTags.includes(t) ? 'tag-purple' : 'tag-default'}`}
                                                onClick={() => editTags.includes(t)
                                                    ? setEditTags(editTags.filter((x) => x !== t))
                                                    : addTag(t)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                #{t}
                                            </button>
                                        ))}
                                    </div>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                        <input
                                            className="form-input"
                                            style={{ flex: 1, fontSize: 12 }}
                                            placeholder="커스텀 태그"
                                            value={tagInput}
                                            onChange={(e) => setTagInput(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && addTag(tagInput)}
                                        />
                                        <button className="btn btn-ghost btn-sm" onClick={() => addTag(tagInput)}>
                                            <Plus size={13} />
                                        </button>
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                                        {editTags.map((t) => (
                                            <TagBadge key={t} tag={t} onRemove={(t) => setEditTags(editTags.filter((x) => x !== t))} />
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                    {(asset.tags || []).length === 0
                                        ? <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>태그 없음</span>
                                        : (asset.tags || []).map((t) => <TagBadge key={t} tag={t} />)
                                    }
                                </div>
                            )}
                        </div>

                        {/* Prompt / URL */}
                        {(asset.type === 'prompt' || isEditing) && (
                            <div style={{ marginBottom: 20 }}>
                                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
                                    프롬프트 텍스트
                                </div>
                                {isEditing ? (
                                    <textarea
                                        className="form-input form-textarea"
                                        style={{ width: '100%', minHeight: 80, fontSize: 12 }}
                                        value={editPrompt}
                                        onChange={(e) => setEditPrompt(e.target.value)}
                                        placeholder="프롬프트 내용..."
                                    />
                                ) : (
                                    asset.promptText && (
                                        <div className="prompt-block" style={{ fontSize: 12 }}>
                                            {asset.promptText}
                                        </div>
                                    )
                                )}
                            </div>
                        )}

                        {(asset.type === 'link' || (isEditing && asset.type === 'link')) && (
                            <div style={{ marginBottom: 20 }}>
                                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>
                                    URL
                                </div>
                                {isEditing ? (
                                    <input
                                        className="form-input"
                                        style={{ width: '100%' }}
                                        value={editUrl}
                                        onChange={(e) => setEditUrl(e.target.value)}
                                    />
                                ) : (
                                    <a href={asset.url} target="_blank" rel="noopener noreferrer"
                                        style={{ color: 'var(--accent3)', fontSize: 13, wordBreak: 'break-all' }}>
                                        {asset.url}
                                    </a>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Footer actions */}
                    <div style={{
                        padding: '16px 24px',
                        borderTop: '1px solid var(--border)',
                        display: 'flex', gap: 8,
                        flexShrink: 0,
                    }}>
                        {(asset.promptText || asset.url) && (
                            <button className="btn btn-ghost btn-sm" onClick={handleCopy}>
                                <Copy size={13} /> 복사
                            </button>
                        )}
                        {asset.dataUrl && (
                            <button className="btn btn-ghost btn-sm" onClick={handleDownload}>
                                <Download size={13} /> 다운로드
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
