import { useState } from 'react';
import { Maximize, Loader, Mic, Zap } from 'lucide-react';
import { klingFetch, dataUrlToBase64, VIDEO_EFFECT_SCENES, TTS_VOICES } from './klingApi.js';

// ── Video Extension Tab ──
export function TabVideoExtend({ accessKey, secretKey, assets, showToast, onTaskCreated }) {
    const [assetId, setAssetId] = useState('');
    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const videoAssets = assets.filter(a => a.type === 'video' && (a.dataUrl || a.url));

    const handleGenerate = async () => {
        const a = assets.find(x => x.id === assetId);
        if (!a) { showToast('영상을 선택해주세요', 'info'); return; }
        setLoading(true);
        try {
            const body = { video_id: a.id, prompt: prompt.trim() || undefined };
            const data = await klingFetch('/v1/videos/video-extend', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            onTaskCreated({ ...data.data, _endpoint: 'video-extend' });
            showToast('영상 연장 요청 완료! ⌛', 'info');
        } catch (e) { showToast(`오류: ${e.message}`, 'info'); }
        finally { setLoading(false); }
    };

    return (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '8px 12px', borderRadius: 8, background: 'var(--bg-elevated)' }}>
                💡 기존 영상을 5초 연장합니다. Kling에서 생성된 task_id 기반으로 동작합니다.
            </div>
            <div className="form-group">
                <label className="form-label">연장할 영상 선택 *</label>
                {videoAssets.length === 0
                    ? <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>⚠️ 저장된 영상 에셋이 없습니다. 히스토리에서 영상을 에셋으로 저장해주세요.</div>
                    : <select className="form-input" value={assetId} onChange={e => setAssetId(e.target.value)}>
                        <option value="">-- 선택 --</option>
                        {videoAssets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                }
            </div>
            <div className="form-group">
                <label className="form-label">연장 프롬프트 (선택)</label>
                <input className="form-input" placeholder="이어서 어떤 동작을 할지 설명 (비우면 자연스럽게 연장)" value={prompt} onChange={e => setPrompt(e.target.value)} />
            </div>
            <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !assetId || !accessKey} style={{ width: '100%', justifyContent: 'center' }}>
                {loading ? <><Loader size={14} className="spin" /> 요청 중...</> : <><Maximize size={14} /> 영상 연장</>}
            </button>
        </div>
    );
}

// ── Video Effects Tab ──
export function TabVideoEffects({ accessKey, secretKey, assets, showToast, onTaskCreated }) {
    const [assetId, setAssetId] = useState('');
    const [scene, setScene] = useState('bloom');
    const [duration, setDuration] = useState('5');
    const [loading, setLoading] = useState(false);
    const imageAssets = assets.filter(a => a.type === 'image' && a.dataUrl);

    const handleGenerate = async () => {
        const a = assets.find(x => x.id === assetId);
        if (!a?.dataUrl) { showToast('이미지 에셋을 선택해주세요', 'info'); return; }
        setLoading(true);
        try {
            const body = {
                image: dataUrlToBase64(a.dataUrl),
                effect_scene: scene,
                duration: parseInt(duration, 10),
            };
            const data = await klingFetch('/v1/videos/effects', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            onTaskCreated({ ...data.data, _endpoint: 'effects' });
            showToast(`${VIDEO_EFFECT_SCENES.find(s => s.value === scene)?.label} 효과 생성 요청 완료! ⌛`, 'info');
        } catch (e) { showToast(`오류: ${e.message}`, 'info'); }
        finally { setLoading(false); }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: 20 }}>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                    <label className="form-label">이미지 에셋 *</label>
                    {imageAssets.length === 0
                        ? <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>⚠️ 이미지 에셋이 없습니다</div>
                        : <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', maxHeight: 180, overflowY: 'auto' }}>
                            {imageAssets.map(a => (
                                <div key={a.id} onClick={() => setAssetId(a.id)} style={{ cursor: 'pointer', border: `2px solid ${assetId === a.id ? 'var(--accent)' : 'transparent'}`, borderRadius: 10, overflow: 'hidden' }}>
                                    <img src={a.dataUrl} style={{ width: 68, height: 68, objectFit: 'cover', display: 'block' }} />
                                </div>
                            ))}
                        </div>
                    }
                </div>

                <div className="form-group">
                    <label className="form-label">효과 선택 *</label>
                    <select className="form-input" value={scene} onChange={e => setScene(e.target.value)}>
                        {VIDEO_EFFECT_SCENES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                </div>

                <div className="form-group">
                    <label className="form-label">길이</label>
                    <select className="form-input" value={duration} onChange={e => setDuration(e.target.value)}>
                        <option value="5">5초</option>
                        <option value="10">10초</option>
                    </select>
                </div>

                <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !assetId || !accessKey} style={{ width: '100%', justifyContent: 'center' }}>
                    {loading ? <><Loader size={14} className="spin" /> 요청 중...</> : <><Zap size={14} /> 효과 적용</>}
                </button>
            </div>

            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 20, height: 'fit-content' }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10, color: 'var(--accent-bright)' }}>선택된 이미지</div>
                {assets.find(a => a.id === assetId)?.dataUrl
                    ? <img src={assets.find(a => a.id === assetId).dataUrl} style={{ width: '100%', borderRadius: 10, objectFit: 'cover' }} />
                    : <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13, borderRadius: 10, background: 'var(--bg-elevated)' }}>이미지를 선택하세요</div>
                }
                <div style={{ marginTop: 10, fontSize: 11, color: 'var(--text-muted)' }}>
                    선택 효과: <strong style={{ color: 'var(--accent-bright)' }}>{VIDEO_EFFECT_SCENES.find(s => s.value === scene)?.label}</strong>
                </div>
            </div>
        </div>
    );
}

// ── Lip Sync Tab ──
export function TabLipSync({ accessKey, secretKey, assets, showToast, onTaskCreated }) {
    const [videoAssetId, setVideoAssetId] = useState('');
    const [audioAssetId, setAudioAssetId] = useState('');
    const [text, setText] = useState('');
    const [voiceId, setVoiceId] = useState('female_1');
    const [mode, setMode] = useState('audio'); // audio | text
    const [loading, setLoading] = useState(false);
    const videoAssets = assets.filter(a => a.type === 'video' && (a.dataUrl || a.url));
    const audioAssets = assets.filter(a => a.type === 'audio' && (a.dataUrl || a.url));

    const handleGenerate = async () => {
        const va = assets.find(x => x.id === videoAssetId);
        if (!va) { showToast('영상을 선택해주세요', 'info'); return; }
        setLoading(true);
        try {
            const body = { video_id: videoAssetId };
            if (mode === 'audio') {
                const aa = assets.find(x => x.id === audioAssetId);
                if (!aa) { showToast('오디오를 선택해주세요', 'info'); setLoading(false); return; }
                body.audio_type = 'file';
                body.audio_file = aa.dataUrl ? dataUrlToBase64(aa.dataUrl) : aa.url;
            } else {
                if (!text.trim()) { showToast('텍스트를 입력해주세요', 'info'); setLoading(false); return; }
                body.audio_type = 'text';
                body.text = text.trim();
                body.voice_id = voiceId;
            }
            const data = await klingFetch('/v1/videos/lip-sync', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            onTaskCreated({ ...data.data, _endpoint: 'lip-sync' });
            showToast('립싱크 생성 요청 완료! ⌛', 'info');
        } catch (e) { showToast(`오류: ${e.message}`, 'info'); }
        finally { setLoading(false); }
    };

    return (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '8px 12px', borderRadius: 8, background: 'var(--bg-elevated)' }}>
                💡 영상의 입모양과 오디오를 동기화합니다. 오디오 파일 또는 텍스트(TTS) 선택 가능.
            </div>

            <div className="form-group">
                <label className="form-label">대상 영상 *</label>
                {videoAssets.length === 0
                    ? <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>⚠️ 저장된 영상이 없습니다</div>
                    : <select className="form-input" value={videoAssetId} onChange={e => setVideoAssetId(e.target.value)}>
                        <option value="">-- 선택 --</option>
                        {videoAssets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                }
            </div>

            <div className="form-group">
                <label className="form-label">오디오 소스</label>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className={`tab${mode === 'audio' ? ' active' : ''}`} onClick={() => setMode('audio')}>🎵 오디오 파일</button>
                    <button className={`tab${mode === 'text' ? ' active' : ''}`} onClick={() => setMode('text')}>📝 텍스트 → 음성</button>
                </div>
            </div>

            {mode === 'audio' ? (
                <div className="form-group">
                    <label className="form-label">오디오 에셋 *</label>
                    {audioAssets.length === 0
                        ? <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>⚠️ 저장된 오디오가 없습니다. 오디오 탭에서 생성 후 저장하세요.</div>
                        : <select className="form-input" value={audioAssetId} onChange={e => setAudioAssetId(e.target.value)}>
                            <option value="">-- 선택 --</option>
                            {audioAssets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </select>
                    }
                </div>
            ) : (
                <>
                    <div className="form-group">
                        <label className="form-label">텍스트 *</label>
                        <textarea className="form-textarea form-input" style={{ minHeight: 80 }}
                            placeholder="안녕하세요! 저는 AI가 만든 캐릭터입니다."
                            value={text} onChange={e => setText(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">목소리 선택</label>
                        <select className="form-input" value={voiceId} onChange={e => setVoiceId(e.target.value)}>
                            {TTS_VOICES.map(v => <option key={v.value} value={v.value}>{v.label}</option>)}
                        </select>
                    </div>
                </>
            )}

            <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !videoAssetId || !accessKey} style={{ width: '100%', justifyContent: 'center' }}>
                {loading ? <><Loader size={14} className="spin" /> 요청 중...</> : <><Mic size={14} /> 립싱크 생성</>}
            </button>
        </div>
    );
}
