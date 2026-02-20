import { useState } from 'react';
import { Image as ImageIcon, Loader, CheckCircle } from 'lucide-react';
import { klingFetch, dataUrlToBase64 } from './klingApi.js';

export default function TabI2V({ accessKey, secretKey, assets, characters, showToast, onTaskCreated }) {
    const [source, setSource] = useState('character'); // character | asset
    const [charId, setCharId] = useState('');
    const [refIdx, setRefIdx] = useState(0);
    const [assetId, setAssetId] = useState('');
    const [tailAssetId, setTailAssetId] = useState(''); // image_tail optional
    const [prompt, setPrompt] = useState('');
    const [duration, setDuration] = useState('5');
    const [model, setModel] = useState('kling-v1-5');
    const [cfgScale, setCfgScale] = useState(0.5);
    const [loading, setLoading] = useState(false);

    const imageAssets = assets.filter(a => a.type === 'image' && a.dataUrl);
    const selectedChar = characters.find(c => c.id === charId);
    const currentRef = selectedChar?.referenceImages?.[refIdx];

    const handleGenerate = async () => {
        if (!prompt.trim()) { showToast('움직임 프롬프트를 입력해주세요', 'info'); return; }

        let imageBase64 = null;
        if (source === 'character') {
            if (!currentRef) { showToast('캐릭터 참조 이미지를 추가해주세요', 'info'); return; }
            imageBase64 = dataUrlToBase64(currentRef);
        } else {
            const a = assets.find(x => x.id === assetId);
            if (!a?.dataUrl) { showToast('이미지 에셋을 선택해주세요', 'info'); return; }
            imageBase64 = dataUrlToBase64(a.dataUrl);
        }

        setLoading(true);
        try {
            const body = {
                model_name: model,
                image: imageBase64,
                prompt: prompt.trim(),
                duration: parseInt(duration, 10),
                cfg_scale: cfgScale,
                mode: 'std',
            };
            // optional tail image
            if (tailAssetId) {
                const ta = assets.find(x => x.id === tailAssetId);
                if (ta?.dataUrl) body.image_tail = dataUrlToBase64(ta.dataUrl);
            }

            const data = await klingFetch('/v1/videos/image2video', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            onTaskCreated({ ...data.data, _endpoint: 'image2video' });
            showToast('이미지 → 영상 생성 요청 완료! ⌛', 'info');
        } catch (e) {
            showToast(`오류: ${e.message}`, 'info');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Source toggle */}
                <div className="form-group">
                    <label className="form-label">이미지 소스</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                        {[{ id: 'character', label: '🐰 캐릭터 참조' }, { id: 'asset', label: '📁 에셋 선택' }].map(({ id, label }) => (
                            <button key={id} className={`tab${source === id ? ' active' : ''}`} onClick={() => setSource(id)}>{label}</button>
                        ))}
                    </div>
                </div>

                {source === 'character' ? (
                    <>
                        <div className="form-group">
                            <label className="form-label">캐릭터 *</label>
                            <select className="form-input" value={charId} onChange={e => { setCharId(e.target.value); setRefIdx(0); }}>
                                <option value="">-- 선택 --</option>
                                {characters.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
                            </select>
                        </div>
                        {selectedChar && (
                            <div className="form-group">
                                <label className="form-label">참조 이미지 ({selectedChar.referenceImages?.length || 0}장)</label>
                                {!selectedChar.referenceImages?.length
                                    ? <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>⚠️ 참조 이미지가 없습니다</div>
                                    : <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                        {selectedChar.referenceImages.map((src, i) => (
                                            <div key={i} onClick={() => setRefIdx(i)} style={{ cursor: 'pointer', border: `2px solid ${refIdx === i ? 'var(--accent)' : 'transparent'}`, borderRadius: 10, overflow: 'hidden' }}>
                                                <img src={src} style={{ width: 68, height: 68, objectFit: 'cover', display: 'block' }} />
                                            </div>
                                        ))}
                                    </div>
                                }
                            </div>
                        )}
                    </>
                ) : (
                    <div className="form-group">
                        <label className="form-label">이미지 에셋 * ({imageAssets.length}개)</label>
                        {imageAssets.length === 0
                            ? <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>⚠️ 이미지 에셋이 없습니다</div>
                            : <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', maxHeight: 200, overflowY: 'auto' }}>
                                {imageAssets.map(a => (
                                    <div key={a.id} onClick={() => setAssetId(a.id)} style={{ cursor: 'pointer', border: `2px solid ${assetId === a.id ? 'var(--accent)' : 'transparent'}`, borderRadius: 10, overflow: 'hidden', position: 'relative' }}>
                                        <img src={a.dataUrl} style={{ width: 68, height: 68, objectFit: 'cover', display: 'block' }} />
                                        {assetId === a.id && <div style={{ position: 'absolute', inset: 0, background: 'rgba(167,139,250,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CheckCircle size={18} color="white" /></div>}
                                    </div>
                                ))}
                            </div>
                        }
                    </div>
                )}

                {/* Optional tail image */}
                <div className="form-group">
                    <label className="form-label">마지막 프레임 이미지 (선택)</label>
                    <select className="form-input" value={tailAssetId} onChange={e => setTailAssetId(e.target.value)}>
                        <option value="">사용 안 함</option>
                        {imageAssets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                </div>

                <div className="form-group">
                    <label className="form-label">움직임/동작 프롬프트 *</label>
                    <textarea className="form-textarea form-input" style={{ minHeight: 80 }}
                        placeholder="dancing to K-pop, waving hands, spinning around..."
                        value={prompt} onChange={e => setPrompt(e.target.value)} />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label className="form-label">모델</label>
                        <select className="form-input" value={model} onChange={e => setModel(e.target.value)}>
                            <option value="kling-v1">Kling v1</option>
                            <option value="kling-v1-5">Kling v1.5</option>
                            <option value="kling-v1-6">Kling v1.6</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">길이</label>
                        <select className="form-input" value={duration} onChange={e => setDuration(e.target.value)}>
                            <option value="5">5초</option>
                            <option value="10">10초</option>
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">CFG Scale: {cfgScale}</label>
                    <input type="range" min={0} max={1} step={0.1} value={cfgScale}
                        onChange={e => setCfgScale(Number(e.target.value))} style={{ width: '100%' }} />
                </div>

                <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !accessKey}
                    style={{ width: '100%', justifyContent: 'center' }}>
                    {loading ? <><Loader size={14} className="spin" /> 요청 중...</> : <><ImageIcon size={14} /> 이미지 → 영상</>}
                </button>
            </div>

            {/* Preview */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 20, height: 'fit-content' }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: 'var(--accent-bright)' }}>선택된 이미지</div>
                {(source === 'character' && currentRef)
                    ? <img src={currentRef} style={{ width: '100%', borderRadius: 10, objectFit: 'cover' }} />
                    : (source === 'asset' && assets.find(a => a.id === assetId)?.dataUrl)
                        ? <img src={assets.find(a => a.id === assetId).dataUrl} style={{ width: '100%', borderRadius: 10, objectFit: 'cover' }} />
                        : <div style={{ height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13, borderRadius: 10, background: 'var(--bg-elevated)', flexDirection: 'column', gap: 8 }}>
                            <ImageIcon size={28} style={{ opacity: 0.3 }} /><span>이미지를 선택하세요</span>
                        </div>
                }
                <div style={{ marginTop: 12, fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.8 }}>
                    💡 정면 얼굴, 단순 배경이 좋습니다<br />
                    마지막 프레임 지정으로 시작↔끝 지정 가능
                </div>
            </div>
        </div>
    );
}
