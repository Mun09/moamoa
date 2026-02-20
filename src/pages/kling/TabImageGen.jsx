import { useState } from 'react';
import { ImageIcon, Loader, Layers } from 'lucide-react';
import { klingFetch, dataUrlToBase64 } from './klingApi.js';

// ── Text to Image Tab ──
export function TabTextToImage({ accessKey, secretKey, addAsset, showToast }) {
    const [prompt, setPrompt] = useState('');
    const [negPrompt, setNegPrompt] = useState('');
    const [model, setModel] = useState('kling-v1-5');
    const [ratio, setRatio] = useState('1:1');
    const [n, setN] = useState(1);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim()) { showToast('프롬프트를 입력해주세요', 'info'); return; }
        setLoading(true);
        try {
            const body = {
                model_name: model,
                prompt: prompt.trim(),
                negative_prompt: negPrompt.trim() || undefined,
                aspect_ratio: ratio,
                n,
            };
            const data = await klingFetch('/v1/images/generations', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            const imgs = data.data?.images || data.data?.works || [];
            setResults(imgs);
            showToast(`이미지 ${imgs.length}장 생성 완료! 🎨`, 'success');
        } catch (e) { showToast(`오류: ${e.message}`, 'info'); }
        finally { setLoading(false); }
    };

    const saveImage = async (url, idx) => {
        try {
            const blob = await (await fetch(url)).blob();
            const dataUrl = await new Promise(r => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(blob); });
            addAsset({ type: 'image', name: `kling_img_${idx + 1}.png`, dataUrl, tags: ['kling', 'generated', 'image'] });
            showToast('이미지가 에셋으로 저장됐어요!', 'success');
        } catch { showToast('이미지 저장 실패', 'info'); }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                    <label className="form-label">프롬프트 *</label>
                    <textarea className="form-textarea form-input" style={{ minHeight: 100 }}
                        placeholder="A cute anime girl with pink hair, pastel background, soft lighting..."
                        value={prompt} onChange={e => setPrompt(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">네거티브 프롬프트</label>
                    <input className="form-input" placeholder="blurry, ugly, watermark..." value={negPrompt} onChange={e => setNegPrompt(e.target.value)} />
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label className="form-label">모델</label>
                        <select className="form-input" value={model} onChange={e => setModel(e.target.value)}>
                            <option value="kling-v1">Kling v1</option>
                            <option value="kling-v1-5">Kling v1.5</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">비율</label>
                        <select className="form-input" value={ratio} onChange={e => setRatio(e.target.value)}>
                            <option value="1:1">1:1</option>
                            <option value="16:9">16:9</option>
                            <option value="9:16">9:16</option>
                            <option value="4:3">4:3</option>
                            <option value="3:4">3:4</option>
                            <option value="3:2">3:2</option>
                            <option value="2:3">2:3</option>
                        </select>
                    </div>
                </div>
                <div className="form-group">
                    <label className="form-label">생성 개수: {n}장</label>
                    <input type="range" min={1} max={9} step={1} value={n}
                        onChange={e => setN(Number(e.target.value))} style={{ width: '100%' }} />
                </div>
                <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !accessKey} style={{ width: '100%', justifyContent: 'center' }}>
                    {loading ? <><Loader size={14} className="spin" /> 생성 중...</> : <><ImageIcon size={14} /> 이미지 생성</>}
                </button>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 20 }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: 'var(--accent-bright)' }}>생성 결과</div>
                {results.length === 0
                    ? <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13, borderRadius: 10, background: 'var(--bg-elevated)' }}>생성 후 여기에 표시됩니다</div>
                    : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
                        {results.map((img, i) => (
                            <div key={i} style={{ borderRadius: 10, overflow: 'hidden', position: 'relative' }}>
                                <img src={img.url || img} style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' }} />
                                <button className="btn btn-primary btn-sm" onClick={() => saveImage(img.url || img, i)}
                                    style={{ position: 'absolute', bottom: 6, right: 6 }}>저장</button>
                            </div>
                        ))}
                    </div>
                }
            </div>
        </div>
    );
}

// ── Multi-Image to Image Tab ──
export function TabMultiI2I({ accessKey, secretKey, assets, addAsset, showToast }) {
    const [selectedAssets, setSelectedAssets] = useState([]);
    const [prompt, setPrompt] = useState('');
    const [negPrompt, setNegPrompt] = useState('');
    const [model, setModel] = useState('kolors-virtual-try-on-v1');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const imageAssets = assets.filter(a => a.type === 'image' && a.dataUrl);

    const toggle = (id) => setSelectedAssets(prev =>
        prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );

    const handleGenerate = async () => {
        if (!prompt.trim()) { showToast('프롬프트를 입력해주세요', 'info'); return; }
        if (selectedAssets.length < 1) { showToast('이미지를 선택해주세요', 'info'); return; }
        setLoading(true);
        try {
            const imageList = selectedAssets.map(id => {
                const a = assets.find(x => x.id === id);
                return a?.dataUrl ? dataUrlToBase64(a.dataUrl) : null;
            }).filter(Boolean);

            const body = { model_name: model, image_list: imageList, prompt: prompt.trim(), negative_prompt: negPrompt.trim() || undefined };
            const data = await klingFetch('/v1/images/multi-image2image', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            const imgs = data.data?.images || data.data?.works || [];
            setResults(imgs);
            showToast(`이미지 합성 완료! 🎨`, 'success');
        } catch (e) { showToast(`오류: ${e.message}`, 'info'); }
        finally { setLoading(false); }
    };

    const saveImage = async (url, idx) => {
        try {
            const blob = await (await fetch(url)).blob();
            const dataUrl = await new Promise(r => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(blob); });
            addAsset({ type: 'image', name: `kling_multi_img_${idx + 1}.png`, dataUrl, tags: ['kling', 'multi-image', 'generated'] });
            showToast('에셋으로 저장됐어요!', 'success');
        } catch { showToast('저장 실패', 'info'); }
    };

    return (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '8px 12px', borderRadius: 8, background: 'var(--bg-elevated)' }}>
                💡 여러 참조 이미지를 합성하여 새 이미지를 생성합니다 (가상 피팅, 캐릭터 합성 등)
            </div>

            <div className="form-group">
                <label className="form-label">모델</label>
                <select className="form-input" value={model} onChange={e => setModel(e.target.value)}>
                    <option value="kolors-virtual-try-on-v1">Virtual Try-On v1</option>
                    <option value="kolors-virtual-try-on-v1-5">Virtual Try-On v1.5</option>
                    <option value="kling-v1-5">Kling v1.5</option>
                </select>
            </div>

            <div className="form-group">
                <label className="form-label">참조 이미지 선택 ({selectedAssets.length}/4)</label>
                {imageAssets.length === 0
                    ? <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>⚠️ 이미지 에셋이 없습니다</div>
                    : <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', maxHeight: 200, overflowY: 'auto' }}>
                        {imageAssets.map(a => {
                            const sel = selectedAssets.includes(a.id);
                            return (
                                <div key={a.id} onClick={() => toggle(a.id)} style={{ cursor: 'pointer', border: `2px solid ${sel ? 'var(--accent)' : 'transparent'}`, borderRadius: 10, overflow: 'hidden', position: 'relative' }}>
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

            <div className="form-group">
                <label className="form-label">프롬프트 *</label>
                <textarea className="form-textarea form-input" style={{ minHeight: 80 }}
                    placeholder="Combine the character and outfit together naturally..."
                    value={prompt} onChange={e => setPrompt(e.target.value)} />
            </div>
            <div className="form-group">
                <label className="form-label">네거티브 프롬프트</label>
                <input className="form-input" placeholder="blurry, distorted..." value={negPrompt} onChange={e => setNegPrompt(e.target.value)} />
            </div>

            <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !accessKey || selectedAssets.length === 0} style={{ width: '100%', justifyContent: 'center' }}>
                {loading ? <><Loader size={14} className="spin" /> 생성 중...</> : <><Layers size={14} /> 이미지 합성</>}
            </button>

            {results.length > 0 && (
                <div>
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: 'var(--accent-bright)' }}>결과</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {results.map((img, i) => (
                            <div key={i} style={{ borderRadius: 10, overflow: 'hidden', position: 'relative' }}>
                                <img src={img.url || img} style={{ width: 150, height: 150, objectFit: 'cover', display: 'block' }} />
                                <button className="btn btn-primary btn-sm" onClick={() => saveImage(img.url || img, i)} style={{ position: 'absolute', bottom: 6, right: 6 }}>저장</button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Image Expansion Tab ──
export function TabImageExpand({ accessKey, secretKey, assets, addAsset, showToast }) {
    const [assetId, setAssetId] = useState('');
    const [prompt, setPrompt] = useState('');
    const [up, setUp] = useState(0);
    const [down, setDown] = useState(0);
    const [left, setLeft] = useState(0);
    const [right, setRight] = useState(0);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const imageAssets = assets.filter(a => a.type === 'image' && a.dataUrl);

    const handleGenerate = async () => {
        const a = assets.find(x => x.id === assetId);
        if (!a?.dataUrl) { showToast('이미지를 선택해주세요', 'info'); return; }
        if (up === 0 && down === 0 && left === 0 && right === 0) { showToast('확장 방향을 하나 이상 설정해주세요', 'info'); return; }
        setLoading(true);
        try {
            const body = {
                image: dataUrlToBase64(a.dataUrl),
                prompt: prompt.trim() || undefined,
                up_expansion_ratio: up || undefined,
                down_expansion_ratio: down || undefined,
                left_expansion_ratio: left || undefined,
                right_expansion_ratio: right || undefined,
            };
            const data = await klingFetch('/v1/images/editing/segments', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            const url = data.data?.image?.url;
            if (url) setResult(url);
            showToast('이미지 확장 완료! 🖼️', 'success');
        } catch (e) { showToast(`오류: ${e.message}`, 'info'); }
        finally { setLoading(false); }
    };

    const RatioSlider = ({ label, value, setValue }) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', width: 40, flexShrink: 0 }}>{label}</span>
            <input type="range" min={0} max={2} step={0.1} value={value}
                onChange={e => setValue(Number(e.target.value))} style={{ flex: 1 }} />
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', width: 36, textAlign: 'right' }}>{value}x</span>
        </div>
    );

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20 }}>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                    <label className="form-label">원본 이미지 *</label>
                    {imageAssets.length === 0
                        ? <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>⚠️ 이미지 에셋이 없습니다</div>
                        : <select className="form-input" value={assetId} onChange={e => setAssetId(e.target.value)}>
                            <option value="">-- 선택 --</option>
                            {imageAssets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </select>
                    }
                </div>

                <div className="form-group">
                    <label className="form-label">확장 비율 (0 = 확장 안 함)</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
                        <RatioSlider label="⬆️ 위" value={up} setValue={setUp} />
                        <RatioSlider label="⬇️ 아래" value={down} setValue={setDown} />
                        <RatioSlider label="⬅️ 왼쪽" value={left} setValue={setLeft} />
                        <RatioSlider label="➡️ 오른쪽" value={right} setValue={setRight} />
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">확장 영역 프롬프트 (선택)</label>
                    <input className="form-input" placeholder="natural background, seamless continuation..." value={prompt} onChange={e => setPrompt(e.target.value)} />
                </div>

                <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !assetId || !accessKey} style={{ width: '100%', justifyContent: 'center' }}>
                    {loading ? <><Loader size={14} className="spin" /> 생성 중...</> : '🖼️ 이미지 확장'}
                </button>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 20, height: 'fit-content' }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: 'var(--accent-bright)' }}>결과</div>
                {result
                    ? <>
                        <img src={result} style={{ width: '100%', borderRadius: 10, objectFit: 'cover' }} />
                        <button className="btn btn-primary btn-sm" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}
                            onClick={async () => {
                                try {
                                    const blob = await (await fetch(result)).blob();
                                    const dataUrl = await new Promise(r => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(blob); });
                                    addAsset({ type: 'image', name: 'kling_expanded.png', dataUrl, tags: ['kling', 'expanded'] });
                                    showToast('에셋으로 저장됐어요!', 'success');
                                } catch { showToast('저장 실패', 'info'); }
                            }}>
                            에셋으로 저장
                        </button>
                    </>
                    : <div style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13, borderRadius: 10, background: 'var(--bg-elevated)' }}>확장 후 결과가 여기에 표시됩니다</div>
                }
            </div>
        </div>
    );
}
