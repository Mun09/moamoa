import { useState } from 'react';
import { Film, Loader, Sparkles, Image as ImageIcon, ChevronDown } from 'lucide-react';
import { klingFetch, dataUrlToBase64, CAMERA_TYPES } from './klingApi.js';

// ── Camera Control Sub-Form ──
function CameraControlForm({ value, onChange }) {
    const enabled = !!value;
    return (
        <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                카메라 제어
                <input type="checkbox" checked={enabled}
                    onChange={e => onChange(e.target.checked ? { type: 'zoom_in', config: { speed: 5 } } : null)} />
            </label>
            {enabled && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                    <select className="form-input" value={value.type}
                        onChange={e => onChange({ ...value, type: e.target.value })}>
                        {CAMERA_TYPES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                    {value.type !== 'master_shot' && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <label className="form-label" style={{ flexShrink: 0, marginBottom: 0 }}>강도 (1-10)</label>
                            <input type="range" min={1} max={10} value={value.config?.speed ?? 5}
                                onChange={e => onChange({ ...value, config: { speed: Number(e.target.value) } })}
                                style={{ flex: 1 }} />
                            <span style={{ fontSize: 12, color: 'var(--text-secondary)', width: 20 }}>{value.config?.speed ?? 5}</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default function TabT2V({ accessKey, secretKey, characters, addAsset, showToast, onTaskCreated }) {
    const [prompt, setPrompt] = useState('');
    const [negPrompt, setNegPrompt] = useState('');
    const [model, setModel] = useState('kling-v1-5');
    const [mode, setMode] = useState('std');
    const [duration, setDuration] = useState('5');
    const [ratio, setRatio] = useState('9:16');
    const [cfgScale, setCfgScale] = useState(0.5);
    const [charId, setCharId] = useState('');
    const [cameraCtrl, setCameraCtrl] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim()) { showToast('프롬프트를 입력해주세요', 'info'); return; }
        setLoading(true);
        try {
            const charObj = characters.find(c => c.id === charId);
            const finalPrompt = charObj?.promptTemplate
                ? `${charObj.promptTemplate}, ${prompt.trim()}`
                : prompt.trim();

            const body = {
                model_name: model,
                prompt: finalPrompt,
                negative_prompt: negPrompt.trim() || undefined,
                cfg_scale: cfgScale,
                mode,
                duration: parseInt(duration, 10),
                aspect_ratio: ratio,
            };
            if (cameraCtrl) {
                body.camera_control = cameraCtrl.type === 'master_shot'
                    ? { type: 'master_shot' }
                    : { type: cameraCtrl.type, config: cameraCtrl.config };
            }

            const data = await klingFetch('/v1/videos/text2video', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            onTaskCreated({ ...data.data, _endpoint: 'text2video' });
            showToast('영상 생성 요청 완료! 약 2~3분 소요됩니다 ⌛', 'info');
            addAsset({
                characterId: charId || null, type: 'prompt',
                name: `[Kling T2V] ${finalPrompt.slice(0, 50)}`,
                promptText: finalPrompt, tags: ['kling', 'text2video', ratio],
            });
        } catch (e) {
            showToast(`오류: ${e.message}`, 'info');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20 }}>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Character */}
                <div className="form-group">
                    <label className="form-label">캐릭터 연결 (선택)</label>
                    <select className="form-input" value={charId} onChange={e => setCharId(e.target.value)}>
                        <option value="">연결 안 함</option>
                        {characters.map(c => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
                    </select>
                    {charId && characters.find(c => c.id === charId)?.promptTemplate && (
                        <div style={{ marginTop: 6, padding: '6px 10px', borderRadius: 8, background: 'var(--accent-glow)', fontSize: 12, color: 'var(--accent-bright)' }}>
                            템플릿: {characters.find(c => c.id === charId).promptTemplate}
                        </div>
                    )}
                </div>

                <div className="form-group">
                    <label className="form-label">프롬프트 *</label>
                    <textarea className="form-textarea form-input" style={{ minHeight: 90 }}
                        placeholder="A cute character dancing to K-pop music, studio lighting..."
                        value={prompt} onChange={e => setPrompt(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">네거티브 프롬프트</label>
                    <input className="form-input" placeholder="blurry, low quality..." value={negPrompt} onChange={e => setNegPrompt(e.target.value)} />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label className="form-label">모델</label>
                        <select className="form-input" value={model} onChange={e => setModel(e.target.value)}>
                            <option value="kling-v1">Kling v1</option>
                            <option value="kling-v1-5">Kling v1.5</option>
                            <option value="kling-v1-6">Kling v1.6</option>
                            <option value="kling-v2">Kling v2</option>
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
                            <option value="9:16">9:16 (릴스)</option>
                            <option value="16:9">16:9 (유튜브)</option>
                            <option value="1:1">1:1 (정사각)</option>
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">CFG Scale: {cfgScale}</label>
                    <input type="range" min={0} max={1} step={0.1} value={cfgScale}
                        onChange={e => setCfgScale(Number(e.target.value))} style={{ width: '100%' }} />
                </div>

                <CameraControlForm value={cameraCtrl} onChange={setCameraCtrl} />

                <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !accessKey}
                    style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                    {loading ? <><Loader size={14} className="spin" /> 요청 중...</> : <><Film size={14} /> 영상 생성</>}
                </button>
            </div>

            {/* Tips */}
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 20, height: 'fit-content' }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--accent-bright)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={14} /> 프롬프트 팁
                </div>
                {[['캐릭터', '외모·표정·포즈를 구체적으로'], ['동작', 'dancing, waving, jumping'], ['카메라', 'close-up, full body, slow motion'], ['스타일', 'anime, 3D cartoon, cinematic'], ['배경', 'studio, outdoor, colorful'], ['Camera', '카메라 제어로 줌·패닝·틸트 가능']].map(([k, v]) => (
                    <div key={k} style={{ marginBottom: 8 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)' }}>{k}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{v}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
