import { Film, Loader, RefreshCw, ExternalLink, Plus } from 'lucide-react';
import { STATUS_COLOR, STATUS_LABEL } from './klingApi.js';

export default function TabHistory({ tasks, historyLoading, onRefresh, onImport, onPollResume }) {
    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                <button className="btn btn-ghost btn-sm" onClick={onRefresh} disabled={historyLoading}>
                    <RefreshCw size={13} className={historyLoading ? 'spin' : ''} /> 새로고침
                </button>
            </div>

            {tasks.length === 0 ? (
                <div className="empty-state">
                    <Film size={48} />
                    <h3>생성 기록이 없어요</h3>
                    <p>비디오/이미지 탭에서 콘텐츠를 생성해보세요!</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {tasks.map((task) => {
                        const status = task.task_status;
                        const videoUrl = task.task_result?.videos?.[0]?.url;
                        const imageUrl = task.task_result?.images?.[0]?.url;
                        const audioUrl = task.task_result?.audio?.url;
                        const hasResult = videoUrl || imageUrl || audioUrl;
                        const endpointLabel = {
                            'text2video': '텍스트→영상',
                            'image2video': '이미지→영상',
                            'multi-image2video': '멀티이미지→영상',
                            'video-extend': '영상연장',
                            'effects': '비디오효과',
                            'lip-sync': '립싱크',
                        }[task._endpoint] || task._endpoint || '생성작업';

                        return (
                            <div key={task.task_id} style={{
                                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                                borderRadius: 'var(--radius-lg)', padding: '14px 18px',
                                display: 'flex', gap: 14, alignItems: 'center',
                            }}>
                                {/* Thumbnail */}
                                <div style={{ width: 72, height: 72, borderRadius: 10, overflow: 'hidden', background: 'var(--bg-elevated)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {videoUrl
                                        ? <video src={videoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted loop />
                                        : imageUrl
                                            ? <img src={imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            : (status === 'processing' || status === 'submitted')
                                                ? <Loader size={20} className="spin" style={{ color: 'var(--accent)' }} />
                                                : <Film size={20} style={{ color: 'var(--text-muted)' }} />
                                    }
                                </div>

                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                        <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: `${STATUS_COLOR[status] || '#888'}20`, color: STATUS_COLOR[status] || '#888' }}>
                                            {STATUS_LABEL[status] || status}
                                        </span>
                                        <span className="tag tag-default">{endpointLabel}</span>
                                        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                                            {task.task_id?.slice(0, 14)}...
                                        </span>
                                    </div>
                                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '80%' }}>
                                        {task.task_info?.prompt || task.task_info?.text || '(설명 없음)'}
                                    </p>
                                    {audioUrl && status === 'succeed' && (
                                        <audio controls src={audioUrl} style={{ marginTop: 6, height: 28, width: '100%', maxWidth: 300 }} />
                                    )}
                                </div>

                                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                                    {status === 'succeed' && hasResult && (
                                        <>
                                            <a href={videoUrl || imageUrl || audioUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                                                <ExternalLink size={13} />
                                            </a>
                                            <button className="btn btn-primary btn-sm" onClick={() => onImport(task)}>
                                                <Plus size={13} /> 에셋 저장
                                            </button>
                                        </>
                                    )}
                                    {(status === 'processing' || status === 'submitted') && (
                                        <button className="btn btn-ghost btn-sm" onClick={() => onPollResume(task)}>
                                            <RefreshCw size={13} /> 폴링
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
