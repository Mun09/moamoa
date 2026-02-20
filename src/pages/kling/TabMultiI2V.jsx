import { useState } from 'react';
import { Layers, Loader, CheckCircle } from 'lucide-react';
import { klingFetch, dataUrlToBase64 } from './klingApi.js';

export default function TabMultiI2V({ accessKey, secretKey, assets, characters, showToast, onTaskCreated }) {
    const [selectedAssets, setSelectedAssets] = useState([]); // max 4
    const [selectedChars, setSelectedChars] = useState([]);  // use character ref images
    const [prompt, setPrompt] = useState('');
    const [duration, setDuration] = useState('5');
    const [model, setModel] = useState('kling-v1-5');
    const [ratio, setRatio] = useState('9:16');
    const [mode, setMode] = useState('std');
    const [cfgScale, setCfgScale] = useState(0.5);
    const [inputMode, setInputMode] = useState('asset'); // asset | character
    const [loading, setLoading] = useState(false);

    const imageAssets = assets.filter(a => a.type === 'image' && a.dataUrl);

    const toggleAsset = (id) => {
        setSelectedAssets(prev => prev.includes(id)
            ? prev.filter(x => x !== id)
            : prev.length < 4 ? [...prev, id] : prev
        );
    };

    const handleGenerate = async () => {
        if (!prompt.trim()) { showToast('프롬프트를 입력해주세요', 'info'); return; }

        const imageList = inputMode === 'asset'
            ? selectedAssets.map(id => {
                const a = assets.find(x => x.id === id);
                return a?.dataUrl ? dataUrlToBase64(a.dataUrl) : null;
            }).filter(Boolean)
            : selectedChars.map(({ charId, refIdx }) => {
                const c = characters.find(x => x.id === charId);
                const img = c?.referenceImages?.[refIdx || 0];
                return img ? dataUrlToBase64(img) : null;
            }).filter(Boolean);

        if (imageList.length < 2) { showToast('이미지를 최소 2장 선택해주세요', 'info'); return; }

        setLoading(true);
        try {
            const body = {
                model_name: model,
                image_list: imageList,
                prompt: prompt.trim(),
                duration: parseInt(duration, 10),
                aspect_ratio: ratio,
                cfg_scale: cfgScale,
                mode,
            };
            const data = await klingFetch('/v1/videos/multi-image2video', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            onTaskCreated({ ...data.data, _endpoint: 'multi-image2video' });
            showToast('멀티 이미지 → 영상 생성 요청 완료! ⌛', 'info');
        } catch (e) {
            showToast(`오류: ${e.message}`, 'info');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '8px 12px', borderRadius: 8, background: 'var(--bg-elevated)' }}>
                💡 여러 참조 이미지를 기반으로 일관성 있는 캐릭터 영상을 생성합니다 (최대 4장)
            </div>

            <div className="form-group">
                <label className="form-label">이미지 소스</label>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className={`tab${inputMode === 'asset' ? ' active' : ''}`} onClick={() => setInputMode('asset')}>📁 에셋 선택</button>
                    <button className={`tab${inputMode === 'character' ? ' active' : ''}`} onClick={() => setInputMode('character')}>🐰 캐릭터 참조</button>
                </div>
            </div>

            {inputMode === 'asset' ? (
                <div className="form-group">
                    <label className="form-label">이미지 선택 ({selectedAssets.length}/4)</label>
                    {imageAssets.length === 0
                        ? <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>⚠️ 이미지 에셋이 없습니다</div>
                        : <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', maxHeight: 200, overflowY: 'auto' }}>
                            {imageAssets.map(a => {
                                const sel = selectedAssets.includes(a.id);
                                return (
                                    <div key={a.id} onClick={() => toggleAsset(a.id)} style={{ cursor: 'pointer', border: `2px solid ${sel ? 'var(--accent)' : 'transparent'}`, borderRadius: 10, overflow: 'hidden', position: 'relative' }}>
                                        <img src={a.dataUrl} style={{ width: 68, height: 68, objectFit: 'cover', display: 'block' }} />
                                        {sel && <div style={{ position: 'absolute', top: 4, right: 4, background: 'var(--accent)', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <span style={{ color: '#fff', fontSize: 10, fontWeight: 700 }}>{selectedAssets.indexOf(a.id) + 1}</span>
                                        </div>}
                                    </div>
                                );
                            })}
                        </div>
                    }
                </div>
            ) : (
                <div className="form-group">
                    <label className="form-label">캐릭터 참조 이미지</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {characters.map(c => (
                            c.referenceImages?.length ? (
                                <div key={c.id}>
                                    <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, color: 'var(--text-secondary)' }}>{c.emoji} {c.name}</div>
                                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                        {c.referenceImages.map((src, i) => {
                                            const isSelected = selectedChars.some(x => x.charId === c.id && x.refIdx === i);
                                            return (
                                                <div key={i} onClick={() => {
                                                    if (isSelected) setSelectedChars(p => p.filter(x => !(x.charId === c.id && x.refIdx === i)));
                                                    else if (selectedChars.length < 4) setSelectedChars(p => [...p, { charId: c.id, refIdx: i }]);
                                                }} style={{ cursor: 'pointer', border: `2px solid ${isSelected ? 'var(--accent)' : 'transparent'}`, borderRadius: 8, overflow: 'hidden' }}>
                                                    <img src={src} style={{ width: 56, height: 56, objectFit: 'cover', display: 'block' }} />
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : null
                        ))}
                    </div>
                </div>
            )}

            <div className="form-group">
                <label className="form-label">프롬프트 *</label>
                <textarea className="form-textarea form-input" style={{ minHeight: 80 }}
                    placeholder="Characters interacting, walking together, consistent style..."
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
                    <label className="form-label">모드</label>
                    <select className="form-input" value={mode} onChange={e => setMode(e.target.value)}>
                        <option value="std">Standard</option>
                        <option value="pro">Professional</option>
                    </select>
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label className="form-label">길이</label>
                    <select className="form-input" value={duration} onChange={e => setDuration(e.target.value)}>
                        <option value="5">5초</option>
                        <option value="10">10초</option>
                    </select>
                </div>
                <div className="form-group">
                    <label className="form-label">비율</label>
                    <select className="form-input" value={ratio} onChange={e => setRatio(e.target.value)}>
                        <option value="9:16">9:16</option>
                        <option value="16:9">16:9</option>
                        <option value="1:1">1:1</option>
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
                {loading ? <><Loader size={14} className="spin" /> 요청 중...</> : <><Layers size={14} /> 멀티 이미지 → 영상</>}
            </button>
        </div>
    );
}
