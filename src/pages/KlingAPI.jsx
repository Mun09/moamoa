import { useState, useEffect, useRef } from 'react';
import {
    Key, Save, CheckCircle, AlertCircle, ExternalLink, Clock,
    Film, Image as ImageIcon, Music, Layers, Maximize, Zap, Mic, Volume2, Mic2
} from 'lucide-react';
import { useAssetStore } from '../store/assetStore';
import { useCharacterStore } from '../store/characterStore';
import { useUIStore } from '../store/uiStore';

import { klingFetch } from './kling/klingApi.js';
import TabT2V from './kling/TabT2V.jsx';
import TabI2V from './kling/TabI2V.jsx';
import TabMultiI2V from './kling/TabMultiI2V.jsx';
import { TabVideoExtend, TabVideoEffects, TabLipSync } from './kling/TabVideoUtils.jsx';
import { TabTextToImage, TabMultiI2I, TabImageExpand } from './kling/TabImageGen.jsx';
import { TabTextToAudio, TabVideoToAudio, TabTTS } from './kling/TabAudio.jsx';
import TabHistory from './kling/TabHistory.jsx';

const TABS = [
    { id: 't2v', label: '텍스트→영상', Icon: Film, group: 'video' },
    { id: 'i2v', label: '이미지→영상', Icon: ImageIcon, group: 'video' },
    { id: 'mi2v', label: '멀티→영상', Icon: Layers, group: 'video' },
    { id: 'extend', label: '영상 연장', Icon: Maximize, group: 'video' },
    { id: 'effects', label: '비디오 효과', Icon: Zap, group: 'video' },
    { id: 'lipsync', label: '립싱크', Icon: Mic, group: 'video' },
    { id: 't2i', label: '텍스트→이미지', Icon: ImageIcon, group: 'image' },
    { id: 'mi2i', label: '이미지 합성', Icon: Layers, group: 'image' },
    { id: 'expand', label: '이미지 확장', Icon: Maximize, group: 'image' },
    { id: 't2a', label: '텍스트→오디오', Icon: Music, group: 'audio' },
    { id: 'v2a', label: '영상→오디오', Icon: Volume2, group: 'audio' },
    { id: 'tts', label: 'TTS', Icon: Mic2, group: 'audio' },
    { id: 'history', label: '히스토리', Icon: Clock, group: 'history' },
];

const GROUP_LABELS = { video: '🎬 비디오', image: '🖼️ 이미지', audio: '🎵 오디오', history: '📋 기록' };

// Endpoint to poll path mapping
const POLL_ENDPOINT = {
    'text2video': 'text2video',
    'image2video': 'image2video',
    'multi-image2video': 'multi-image2video',
    'video-extend': 'video-extend',
    'effects': 'effects',
    'lip-sync': 'lip-sync',
};

export default function KlingAPI() {
    const { assets, addAsset } = useAssetStore();
    const { characters } = useCharacterStore();
    const { showToast } = useUIStore();

    const [accessKey, setAccessKey] = useState(() => localStorage.getItem('moamoa-kling-ak') || '');
    const [secretKey, setSecretKey] = useState(() => localStorage.getItem('moamoa-kling-sk') || '');
    const [keySaved, setKeySaved] = useState(() => !!(localStorage.getItem('moamoa-kling-ak') && localStorage.getItem('moamoa-kling-sk')));
    const [tab, setTab] = useState('t2v');
    const [tasks, setTasks] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const pollTimers = useRef({});

    const saveKey = () => {
        const ak = accessKey.trim(), sk = secretKey.trim();
        if (!ak || !sk) { showToast('Access Key와 Secret Key 모두 입력해주세요', 'info'); return; }
        localStorage.setItem('moamoa-kling-ak', ak);
        localStorage.setItem('moamoa-kling-sk', sk);
        setKeySaved(true);
        showToast('API 키 저장 완료!', 'success');
    };
    const clearKey = () => {
        setAccessKey(''); setSecretKey('');
        localStorage.removeItem('moamoa-kling-ak'); localStorage.removeItem('moamoa-kling-sk');
        setKeySaved(false);
    };

    const pollTask = (taskId, endpoint) => {
        if (pollTimers.current[taskId]) return;
        const pollPath = POLL_ENDPOINT[endpoint] || endpoint;
        pollTimers.current[taskId] = setInterval(async () => {
            try {
                const data = await klingFetch(`/v1/videos/${pollPath}/${taskId}`, accessKey, secretKey);
                const task = data.data;
                setTasks(prev => prev.map(t => t.task_id === taskId ? { ...t, ...task } : t));
                if (task.task_status === 'succeed' || task.task_status === 'failed') {
                    clearInterval(pollTimers.current[taskId]);
                    delete pollTimers.current[taskId];
                    showToast(task.task_status === 'succeed' ? '완료! 히스토리에서 확인하세요 🎬' : '생성 실패 😢',
                        task.task_status === 'succeed' ? 'success' : 'info');
                }
            } catch { /* ignore */ }
        }, 5000);
    };

    const handleTaskCreated = (task) => {
        setTasks(prev => [task, ...prev]);
        setTab('history');
        if (task._endpoint && task.task_id) {
            pollTask(task.task_id, task._endpoint);
        }
    };

    const fetchHistory = async () => {
        if (!keySaved) return;
        setHistoryLoading(true);
        try {
            const [t2v, i2v] = await Promise.allSettled([
                klingFetch('/v1/videos/text2video?pageSize=20', accessKey, secretKey),
                klingFetch('/v1/videos/image2video?pageSize=20', accessKey, secretKey),
            ]);
            const combined = [
                ...(t2v.status === 'fulfilled' ? (t2v.value.data?.list || []).map(t => ({ ...t, _endpoint: 'text2video' })) : []),
                ...(i2v.status === 'fulfilled' ? (i2v.value.data?.list || []).map(t => ({ ...t, _endpoint: 'image2video' })) : []),
            ].sort((a, b) => (b.created_at || 0) - (a.created_at || 0));
            setTasks(combined);
            showToast(`${combined.length}개 기록 불러왔어요`, 'success');
            combined.filter(t => t.task_status === 'processing' || t.task_status === 'submitted')
                .forEach(t => pollTask(t.task_id, t._endpoint || 'text2video'));
        } catch (e) { showToast(`히스토리 오류: ${e.message}`, 'info'); }
        finally { setHistoryLoading(false); }
    };

    useEffect(() => {
        if (tab === 'history' && keySaved) fetchHistory();
    }, [tab]);

    const handleImport = async (task) => {
        const videoUrl = task.task_result?.videos?.[0]?.url;
        const imageUrl = task.task_result?.images?.[0]?.url;
        const audioUrl = task.task_result?.audio?.url;
        const url = videoUrl || imageUrl || audioUrl;
        if (!url) { showToast('결과 URL이 없습니다', 'info'); return; }
        showToast('다운로드 중...', 'info');
        try {
            const blob = await (await fetch(url)).blob();
            const dataUrl = await new Promise(r => { const rd = new FileReader(); rd.onload = () => r(rd.result); rd.readAsDataURL(blob); });
            const type = videoUrl ? 'video' : imageUrl ? 'image' : 'audio';
            const ext = videoUrl ? 'mp4' : imageUrl ? 'png' : 'mp3';
            addAsset({ characterId: null, type, name: `kling_${task._endpoint}_${task.task_id?.slice(-6)}.${ext}`, dataUrl, tags: ['kling', task._endpoint, 'generated'], promptText: task.task_info?.prompt });
            showToast('모아모아 에셋으로 저장됐어요! 🎉', 'success');
        } catch {
            addAsset({ characterId: null, type: 'link', name: `kling_${task.task_id?.slice(-6)}`, url, tags: ['kling', 'generated'], promptText: task.task_info?.prompt });
            showToast('링크로 저장됐어요 (파일 저장 실패)', 'info');
        }
    };

    const processingCount = tasks.filter(t => t.task_status === 'processing' || t.task_status === 'submitted').length;

    // Group tabs for rendering
    const groups = ['video', 'image', 'audio', 'history'];

    return (
        <main className="page">
            <div className="page-header">
                <div>
                    <h1>Kling AI 연동</h1>
                    <p>영상·이미지·오디오 생성 — Kling API 전체 기능</p>
                </div>
            </div>

            {/* API Key */}
            <div style={{ background: 'var(--bg-surface)', border: `1px solid ${keySaved ? 'rgba(134,239,172,0.3)' : 'var(--border)'}`, borderRadius: 'var(--radius-xl)', padding: 20, marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <Key size={15} style={{ color: keySaved ? '#86efac' : 'var(--accent)' }} />
                    <span style={{ fontWeight: 700, fontSize: 14 }}>Kling API 키</span>
                    {keySaved && <span className="tag tag-green"><CheckCircle size={10} /> 연결됨</span>}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <input className="form-input" type="password" style={{ fontFamily: 'monospace' }}
                        placeholder="Access Key" value={accessKey}
                        onChange={e => { setAccessKey(e.target.value); setKeySaved(false); }}
                        onKeyDown={e => e.key === 'Enter' && saveKey()} />
                    <input className="form-input" type="password" style={{ fontFamily: 'monospace' }}
                        placeholder="Secret Key" value={secretKey}
                        onChange={e => { setSecretKey(e.target.value); setKeySaved(false); }}
                        onKeyDown={e => e.key === 'Enter' && saveKey()} />
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-primary btn-sm" onClick={saveKey} disabled={!accessKey.trim() || !secretKey.trim()}>
                            <Save size={13} /> 저장
                        </button>
                        {keySaved && <button className="btn btn-ghost btn-sm" onClick={clearKey}>삭제</button>}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span>🔒 localStorage에만 저장, 외부 전송 없음</span>
                    <a href="https://app.klingai.com/global/dev" target="_blank" rel="noopener noreferrer"
                        style={{ color: 'var(--accent3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        키 발급받기 <ExternalLink size={11} />
                    </a>
                </div>
                {!keySaved && (
                    <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 8, background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', fontSize: 12, color: '#fbbf24', display: 'flex', gap: 8, alignItems: 'center' }}>
                        <AlertCircle size={13} /> API 키를 저장해야 기능을 사용할 수 있습니다.
                    </div>
                )}
            </div>

            {/* Tab Groups */}
            <div style={{ marginBottom: 20 }}>
                {groups.map(group => {
                    const groupTabs = TABS.filter(t => t.group === group);
                    return (
                        <div key={group} style={{ marginBottom: 8 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {GROUP_LABELS[group]}
                            </div>
                            <div className="tabs" style={{ flexWrap: 'wrap' }}>
                                {groupTabs.map(({ id, label, Icon }) => (
                                    <button key={id} className={`tab${tab === id ? ' active' : ''}`} onClick={() => setTab(id)}>
                                        <Icon size={12} /> {label}
                                        {id === 'history' && processingCount > 0 && (
                                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#fbbf24', animation: 'pulse-glow 2s infinite', display: 'inline-block' }} />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Tab Content */}
            {tab === 't2v' && <TabT2V accessKey={accessKey} secretKey={secretKey} characters={characters} addAsset={addAsset} showToast={showToast} onTaskCreated={handleTaskCreated} />}
            {tab === 'i2v' && <TabI2V accessKey={accessKey} secretKey={secretKey} assets={assets} characters={characters} showToast={showToast} onTaskCreated={handleTaskCreated} />}
            {tab === 'mi2v' && <TabMultiI2V accessKey={accessKey} secretKey={secretKey} assets={assets} characters={characters} showToast={showToast} onTaskCreated={handleTaskCreated} />}
            {tab === 'extend' && <TabVideoExtend accessKey={accessKey} secretKey={secretKey} assets={assets} showToast={showToast} onTaskCreated={handleTaskCreated} />}
            {tab === 'effects' && <TabVideoEffects accessKey={accessKey} secretKey={secretKey} assets={assets} showToast={showToast} onTaskCreated={handleTaskCreated} />}
            {tab === 'lipsync' && <TabLipSync accessKey={accessKey} secretKey={secretKey} assets={assets} showToast={showToast} onTaskCreated={handleTaskCreated} />}
            {tab === 't2i' && <TabTextToImage accessKey={accessKey} secretKey={secretKey} addAsset={addAsset} showToast={showToast} />}
            {tab === 'mi2i' && <TabMultiI2I accessKey={accessKey} secretKey={secretKey} assets={assets} addAsset={addAsset} showToast={showToast} />}
            {tab === 'expand' && <TabImageExpand accessKey={accessKey} secretKey={secretKey} assets={assets} addAsset={addAsset} showToast={showToast} />}
            {tab === 't2a' && <TabTextToAudio accessKey={accessKey} secretKey={secretKey} addAsset={addAsset} showToast={showToast} />}
            {tab === 'v2a' && <TabVideoToAudio accessKey={accessKey} secretKey={secretKey} assets={assets} addAsset={addAsset} showToast={showToast} />}
            {tab === 'tts' && <TabTTS accessKey={accessKey} secretKey={secretKey} addAsset={addAsset} showToast={showToast} />}
            {tab === 'history' && <TabHistory tasks={tasks} historyLoading={historyLoading} onRefresh={fetchHistory}
                onImport={handleImport} onPollResume={t => pollTask(t.task_id, t._endpoint || 'text2video')} />}
        </main>
    );
}
