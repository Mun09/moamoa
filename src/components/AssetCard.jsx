import { useState } from 'react';
import { Copy, Trash2, Download, Image as ImgIcon, Video, FileText, Link, Play, Expand } from 'lucide-react';
import TagBadge from './TagBadge';
import AssetDetailModal from './AssetDetailModal';
import { copyToClipboard } from '../utils';
import { useUIStore } from '../store/uiStore';
import { useAssetStore } from '../store/assetStore';

const TYPE_CONFIG = {
    image: { icon: ImgIcon, label: '이미지', cls: 'type-image' },
    video: { icon: Video, label: '영상', cls: 'type-video' },
    prompt: { icon: FileText, label: '프롬프트', cls: 'type-prompt' },
    link: { icon: Link, label: '링크', cls: 'type-link' },
};

export default function AssetCard({ asset, allAssets = [] }) {
    const { deleteAsset } = useAssetStore();
    const { showToast } = useUIStore();
    const [hover, setHover] = useState(false);
    const [showDetail, setShowDetail] = useState(false);

    const cfg = TYPE_CONFIG[asset.type] || TYPE_CONFIG.image;
    const Icon = cfg.icon;

    const handleCopyPrompt = async (e) => {
        e.stopPropagation();
        const text = asset.promptText || asset.url || asset.name;
        await copyToClipboard(text);
        showToast('클립보드에 복사됐어요!', 'success');
    };

    const handleDownload = (e) => {
        e.stopPropagation();
        if (!asset.dataUrl) return;
        const a = document.createElement('a');
        a.href = asset.dataUrl;
        a.download = asset.name;
        a.click();
        showToast('다운로드 시작!', 'info');
    };

    const handleDelete = (e) => {
        e.stopPropagation();
        deleteAsset(asset.id);
    };

    return (
        <>
            <div
                className="asset-card masonry-item"
                onMouseEnter={() => setHover(true)}
                onMouseLeave={() => setHover(false)}
                onClick={() => setShowDetail(true)}
                style={{ cursor: 'pointer' }}
            >
                {/* Media preview */}
                <div style={{ position: 'relative', overflow: 'hidden' }}>
                    {asset.type === 'image' && asset.dataUrl ? (
                        <img
                            src={asset.dataUrl}
                            alt={asset.name}
                            className="asset-card-media asset-card-media-square"
                            style={{ transition: 'transform 0.3s ease', transform: hover ? 'scale(1.04)' : 'scale(1)' }}
                        />
                    ) : asset.type === 'video' && asset.dataUrl ? (
                        <>
                            <video
                                src={asset.dataUrl}
                                className="asset-card-media"
                                muted loop playsInline
                                onMouseEnter={(e) => e.target.play()}
                                onMouseLeave={(e) => { e.target.pause(); e.target.currentTime = 0; }}
                            />
                            <div style={{
                                position: 'absolute', inset: 0,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                background: 'rgba(0,0,0,0.3)',
                                opacity: hover ? 0 : 1,
                                transition: 'opacity 0.2s',
                                pointerEvents: 'none',
                            }}>
                                <Play size={32} fill="white" color="white" />
                            </div>
                        </>
                    ) : asset.type === 'prompt' ? (
                        <div className="prompt-block" style={{ margin: 0, borderRadius: 0, minHeight: 80, fontSize: 12 }}>
                            {asset.promptText || '(프롬프트 없음)'}
                        </div>
                    ) : asset.type === 'link' ? (
                        <div style={{
                            padding: '20px',
                            background: 'var(--bg-elevated)',
                            display: 'flex', alignItems: 'center', gap: 12,
                            color: 'var(--accent3)',
                        }}>
                            <Link size={20} />
                            <span style={{ fontSize: 12, wordBreak: 'break-all', color: 'var(--text-secondary)' }}>
                                {asset.url}
                            </span>
                        </div>
                    ) : (
                        <div style={{
                            background: 'var(--bg-elevated)', height: 80,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <Icon size={24} style={{ color: 'var(--text-muted)' }} />
                        </div>
                    )}

                    {/* Expand overlay on hover */}
                    {(asset.dataUrl || asset.type === 'prompt' || asset.type === 'link') && (
                        <div style={{
                            position: 'absolute', inset: 0,
                            background: 'rgba(0,0,0,0.4)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            opacity: hover ? 1 : 0,
                            transition: 'opacity 0.2s',
                            pointerEvents: hover ? 'auto' : 'none',
                        }}>
                            <div style={{
                                background: 'rgba(0,0,0,0.6)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                borderRadius: 8, padding: '6px 12px',
                                display: 'flex', alignItems: 'center', gap: 6,
                                color: 'white', fontSize: 13, fontWeight: 700,
                            }}>
                                <Expand size={14} /> 확대보기
                            </div>
                        </div>
                    )}
                </div>

                {/* Body */}
                <div className="asset-card-body">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <span className={`type-icon ${cfg.cls}`} style={{ width: 22, height: 22 }}>
                            <Icon size={12} />
                        </span>
                        <span className="asset-card-name" style={{ flex: 1 }}>{asset.name}</span>
                    </div>

                    <div className="asset-card-meta">
                        <span>{asset.date}</span>
                        <span style={{ opacity: 0.5 }}>·</span>
                        <span style={{ color: 'var(--accent)' }}>{asset.version}</span>
                    </div>

                    {asset.tags?.length > 0 && (
                        <div className="asset-card-tags">
                            {asset.tags.slice(0, 4).map((t) => <TagBadge key={t} tag={t} />)}
                        </div>
                    )}

                    <div className="asset-card-actions" onClick={(e) => e.stopPropagation()}>
                        {(asset.promptText || asset.url) && (
                            <button className="btn btn-ghost btn-icon btn-sm" onClick={handleCopyPrompt} title="복사">
                                <Copy size={13} />
                            </button>
                        )}
                        {asset.dataUrl && (
                            <button className="btn btn-ghost btn-icon btn-sm" onClick={handleDownload} title="다운로드">
                                <Download size={13} />
                            </button>
                        )}
                        <button
                            className="btn btn-danger btn-icon btn-sm"
                            style={{ marginLeft: 'auto' }}
                            onClick={handleDelete}
                            title="삭제"
                        >
                            <Trash2 size={13} />
                        </button>
                    </div>
                </div>
            </div>

            {showDetail && (
                <AssetDetailModal
                    asset={asset}
                    allAssets={allAssets}
                    onClose={() => setShowDetail(false)}
                />
            )}
        </>
    );
}
