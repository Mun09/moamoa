import { useState } from 'react';
import { Music, Loader, Volume2, Mic2 } from 'lucide-react';
import { klingFetch, dataUrlToBase64, TTS_VOICES } from './klingApi.js';

// ── Text to Audio Tab ──
export function TabTextToAudio({ accessKey, secretKey, addAsset, showToast }) {
    const [prompt, setPrompt] = useState('');
    const [negPrompt, setNegPrompt] = useState('');
    const [duration, setDuration] = useState(5);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim()) { showToast('요청 설명을 입력해주세요', 'info'); return; }
        setLoading(true);
        try {
            const body = {
                prompt: prompt.trim(),
                negative_prompt: negPrompt.trim() || undefined,
                duration,
            };
            const data = await klingFetch('/v1/audios/generations', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            const audioUrl = data.data?.audio?.url || data.data?.url;
            if (audioUrl) setResult(audioUrl);
            showToast('오디오 생성 완료! 🎵', 'success');
        } catch (e) { showToast(`오류: ${e.message}`, 'info'); }
        finally { setLoading(false); }
    };

    const saveAudio = async () => {
        if (!result) return;
        try {
            const blob = await (await fetch(result)).blob();
            const dataUrl = await new Promise(r => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(blob); });
            addAsset({ type: 'audio', name: `kling_t2a_${Date.now()}.mp3`, dataUrl, tags: ['kling', 'audio', 'generated'] });
            showToast('오디오가 에셋으로 저장됐어요!', 'success');
        } catch { showToast('저장 실패', 'info'); }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                    <label className="form-label">오디오 설명 *</label>
                    <textarea className="form-textarea form-input" style={{ minHeight: 100 }}
                        placeholder="upbeat K-pop background music with synth and drums..."
                        value={prompt} onChange={e => setPrompt(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">네거티브 프롬프트</label>
                    <input className="form-input" placeholder="noise, distortion, speech..." value={negPrompt} onChange={e => setNegPrompt(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">길이: {duration}초</label>
                    <input type="range" min={5} max={90} step={5} value={duration}
                        onChange={e => setDuration(Number(e.target.value))} style={{ width: '100%' }} />
                </div>
                <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !accessKey} style={{ width: '100%', justifyContent: 'center' }}>
                    {loading ? <><Loader size={14} className="spin" /> 생성 중...</> : <><Music size={14} /> 오디오 생성</>}
                </button>
            </div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 20, height: 'fit-content' }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: 'var(--accent-bright)' }}>생성 결과</div>
                {result
                    ? <>
                        <audio controls style={{ width: '100%' }} src={result} />
                        <button className="btn btn-primary btn-sm" onClick={saveAudio} style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}>에셋으로 저장</button>
                    </>
                    : <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13, borderRadius: 10, background: 'var(--bg-elevated)' }}>생성 후 여기에 재생됩니다</div>
                }
            </div>
        </div>
    );
}

// ── Video to Audio Tab ──
export function TabVideoToAudio({ accessKey, secretKey, assets, addAsset, showToast }) {
    const [assetId, setAssetId] = useState('');
    const [prompt, setPrompt] = useState('');
    const [negPrompt, setNegPrompt] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const videoAssets = assets.filter(a => a.type === 'video' && (a.dataUrl || a.url));

    const handleGenerate = async () => {
        const a = assets.find(x => x.id === assetId);
        if (!a) { showToast('영상을 선택해주세요', 'info'); return; }
        setLoading(true);
        try {
            const body = {
                video_url: a.url || a.dataUrl,
                prompt: prompt.trim() || undefined,
                negative_prompt: negPrompt.trim() || undefined,
            };
            const data = await klingFetch('/v1/audios/video2audio', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            const audioUrl = data.data?.audio?.url || data.data?.url;
            if (audioUrl) setResult(audioUrl);
            showToast('영상 → 오디오 생성 완료! 🎵', 'success');
        } catch (e) { showToast(`오류: ${e.message}`, 'info'); }
        finally { setLoading(false); }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '8px 12px', borderRadius: 8, background: 'var(--bg-elevated)' }}>
                    💡 영상의 장면을 분석해 자동으로 배경음/효과음을 생성합니다
                </div>
                <div className="form-group">
                    <label className="form-label">대상 영상 *</label>
                    {videoAssets.length === 0
                        ? <div style={{ padding: 10, borderRadius: 8, background: 'var(--bg-elevated)', fontSize: 13, color: 'var(--text-muted)' }}>⚠️ 저장된 영상이 없습니다</div>
                        : <select className="form-input" value={assetId} onChange={e => setAssetId(e.target.value)}>
                            <option value="">-- 선택 --</option>
                            {videoAssets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </select>
                    }
                </div>
                <div className="form-group">
                    <label className="form-label">오디오 스타일 설명 (선택)</label>
                    <input className="form-input" placeholder="cinematic music, epic, emotional..." value={prompt} onChange={e => setPrompt(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">네거티브 프롬프트</label>
                    <input className="form-input" placeholder="speech, vocal..." value={negPrompt} onChange={e => setNegPrompt(e.target.value)} />
                </div>
                <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !assetId || !accessKey} style={{ width: '100%', justifyContent: 'center' }}>
                    {loading ? <><Loader size={14} className="spin" /> 생성 중...</> : <><Volume2 size={14} /> 오디오 생성</>}
                </button>
            </div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 20, height: 'fit-content' }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: 'var(--accent-bright)' }}>생성 결과</div>
                {result
                    ? <>
                        <audio controls style={{ width: '100%' }} src={result} />
                        <button className="btn btn-primary btn-sm" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}
                            onClick={async () => {
                                try {
                                    const blob = await (await fetch(result)).blob();
                                    const dataUrl = await new Promise(r => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(blob); });
                                    addAsset({ type: 'audio', name: `kling_v2a_${Date.now()}.mp3`, dataUrl, tags: ['kling', 'audio', 'generated'] });
                                    showToast('에셋으로 저장됐어요!', 'success');
                                } catch { showToast('저장 실패', 'info'); }
                            }}>에셋으로 저장</button>
                    </>
                    : <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13, borderRadius: 10, background: 'var(--bg-elevated)' }}>생성 후 여기에 재생됩니다</div>
                }
            </div>
        </div>
    );
}

// ── TTS Tab ──
export function TabTTS({ accessKey, secretKey, addAsset, showToast }) {
    const [text, setText] = useState('');
    const [voiceId, setVoiceId] = useState('female_1');
    const [speed, setSpeed] = useState(1.0);
    const [volume, setVolume] = useState(1.0);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        if (!text.trim()) { showToast('텍스트를 입력해주세요', 'info'); return; }
        setLoading(true);
        try {
            const body = { text: text.trim(), voice_id: voiceId, speed, volume };
            const data = await klingFetch('/v1/audios/speech', accessKey, secretKey, {
                method: 'POST', body: JSON.stringify(body),
            });
            const audioUrl = data.data?.audio?.url || data.data?.url;
            if (audioUrl) setResult(audioUrl);
            showToast('TTS 생성 완료! 🎙️', 'success');
        } catch (e) { showToast(`오류: ${e.message}`, 'info'); }
        finally { setLoading(false); }
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="form-group">
                    <label className="form-label">텍스트 *</label>
                    <textarea className="form-textarea form-input" style={{ minHeight: 120 }}
                        placeholder="안녕하세요! 저는 Kling AI로 만들어진 캐릭터입니다."
                        value={text} onChange={e => setText(e.target.value)} />
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{text.length}자</span>
                </div>
                <div className="form-group">
                    <label className="form-label">목소리</label>
                    <select className="form-input" value={voiceId} onChange={e => setVoiceId(e.target.value)}>
                        {TTS_VOICES.map(v => <option key={v.value} value={v.value}>{v.label}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label className="form-label">속도: {speed.toFixed(1)}x</label>
                    <input type="range" min={0.5} max={2.0} step={0.1} value={speed}
                        onChange={e => setSpeed(Number(e.target.value))} style={{ width: '100%' }} />
                </div>
                <div className="form-group">
                    <label className="form-label">볼륨: {volume.toFixed(1)}</label>
                    <input type="range" min={0.5} max={2.0} step={0.1} value={volume}
                        onChange={e => setVolume(Number(e.target.value))} style={{ width: '100%' }} />
                </div>
                <button className="btn btn-primary" onClick={handleGenerate} disabled={loading || !accessKey} style={{ width: '100%', justifyContent: 'center' }}>
                    {loading ? <><Loader size={14} className="spin" /> 생성 중...</> : <><Mic2 size={14} /> TTS 생성</>}
                </button>
            </div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: 20, height: 'fit-content' }}>
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 12, color: 'var(--accent-bright)' }}>생성된 음성</div>
                {result
                    ? <>
                        <audio controls style={{ width: '100%' }} src={result} />
                        <button className="btn btn-primary btn-sm" style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}
                            onClick={async () => {
                                try {
                                    const blob = await (await fetch(result)).blob();
                                    const dataUrl = await new Promise(r => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(blob); });
                                    addAsset({ type: 'audio', name: `kling_tts_${Date.now()}.mp3`, dataUrl, tags: ['kling', 'tts', 'audio'] });
                                    showToast('에셋으로 저장됐어요!', 'success');
                                } catch { showToast('저장 실패', 'info'); }
                            }}>에셋으로 저장</button>
                    </>
                    : <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13, borderRadius: 10, background: 'var(--bg-elevated)' }}>생성 후 여기에 재생됩니다</div>
                }
            </div>
        </div>
    );
}
