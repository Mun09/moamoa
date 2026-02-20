import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, FolderOpen, TrendingUp, ArrowRight, Plus, Sparkles } from 'lucide-react';
import { useCharacterStore } from '../store/characterStore';
import { useAssetStore } from '../store/assetStore';
import AssetCard from '../components/AssetCard';
import CharacterModal from '../components/CharacterModal';

export default function Dashboard() {
    const characters = useCharacterStore((s) => s.characters);
    const assets = useAssetStore((s) => s.assets);
    const [showModal, setShowModal] = useState(false);

    const now = new Date();
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const thisWeek = assets.filter((a) => new Date(a.createdAt) > weekAgo).length;

    return (
        <main className="page">
            {/* Hero */}
            <div style={{
                background: 'linear-gradient(135deg, var(--accent-glow), var(--accent2-glow))',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-xl)',
                padding: '32px 36px',
                marginBottom: 32,
                position: 'relative',
                overflow: 'hidden',
            }}>
                <div style={{
                    position: 'absolute', top: -40, right: -40,
                    width: 200, height: 200,
                    background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)',
                }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <Sparkles size={22} style={{ color: 'var(--accent-bright)' }} />
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent-bright)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        나만의 AI 캐릭터 아카이브
                    </span>
                </div>
                <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>
                    안녕하세요! 오늘도&nbsp;
                    <span style={{ background: 'linear-gradient(135deg, var(--accent-bright), var(--accent2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                        모아모아
                    </span>
                    와 함께 🎬
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 20, maxWidth: 480 }}>
                    하루 5개 릴스, 한 곳에서 관리하세요.
                    이제 "그 토끼 어디 갔지?" 하는 일 없어요.
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={16} /> 캐릭터 만들기
                    </button>
                    <Link to="/assets" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
                        <FolderOpen size={16} /> 에셋 업로드
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="stats-grid">
                {[
                    { label: '내 캐릭터', value: characters.length, sub: '개 활성', icon: Users, to: '/characters' },
                    { label: '총 에셋 수', value: assets.length, sub: '개 보관됨', icon: FolderOpen, to: '/assets' },
                    { label: '이번 주 추가', value: thisWeek, sub: '개 업로드', icon: TrendingUp, to: '/assets' },
                ].map(({ label, value, sub, icon: Icon, to }) => (
                    <Link key={label} to={to} className="glass-card stat-card" style={{ textDecoration: 'none' }}>
                        <div style={{ display: 'flex', align: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                            <span className="stat-label">{label}</span>
                            <Icon size={16} style={{ color: 'var(--text-muted)' }} />
                        </div>
                        <div className="stat-value">{value}</div>
                        <div className="stat-sub">{sub}</div>
                    </Link>
                ))}
            </div>

            {/* Recent Characters */}
            {characters.length > 0 && (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <h2 className="section-heading">최근 캐릭터</h2>
                        <Link to="/characters" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--accent)' }}>
                            전체 보기 <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div className="h-scroll" style={{ marginBottom: 36 }}>
                        {characters.slice(0, 6).map((c) => (
                            <Link
                                key={c.id}
                                to={`/characters?id=${c.id}`}
                                className="glass-card"
                                style={{
                                    padding: '16px 20px', minWidth: 160, textAlign: 'center',
                                    textDecoration: 'none', flexShrink: 0,
                                }}
                            >
                                <div style={{ fontSize: 40, marginBottom: 8 }}>{c.emoji}</div>
                                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{c.name}</div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                    {assets.filter((a) => a.characterId === c.id).length}개 에셋
                                </div>
                            </Link>
                        ))}
                    </div>
                </>
            )}

            {/* Recent Assets */}
            {assets.length > 0 && (
                <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <h2 className="section-heading">최근 업로드 에셋</h2>
                        <Link to="/assets" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: 'var(--accent)' }}>
                            전체 보기 <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div className="masonry-grid">
                        {assets.slice(0, 8).map((a) => <AssetCard key={a.id} asset={a} />)}
                    </div>
                </>
            )}

            {/* Empty state */}
            {characters.length === 0 && assets.length === 0 && (
                <div className="empty-state">
                    <Sparkles size={64} />
                    <h3>아직 아무것도 없어요</h3>
                    <p>캐릭터를 먼저 만들고, 자산을 올려보세요!</p>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={16} /> 첫 캐릭터 만들기
                    </button>
                </div>
            )}

            {showModal && <CharacterModal onClose={() => setShowModal(false)} />}
        </main>
    );
}
