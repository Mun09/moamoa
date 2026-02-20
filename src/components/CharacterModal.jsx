import { useState, useRef } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import TagBadge from './TagBadge';
import { useCharacterStore } from '../store/characterStore';
import { useUIStore } from '../store/uiStore';
import { readFileAsDataURL } from '../utils';

const EMOJIS = ['🐰', '🐼', '🦊', '🐻', '🐶', '🐱', '🦁', '🐸', '🦄', '🌸', '⭐', '🔥', '💫', '🎀', '🌙'];

export default function CharacterModal({ onClose, editId }) {
    const { addCharacter, updateCharacter, getCharacter } = useCharacterStore();
    const { showToast } = useUIStore();

    const existing = editId ? getCharacter(editId) : null;

    const [name, setName] = useState(existing?.name || '');
    const [emoji, setEmoji] = useState(existing?.emoji || '🐰');
    const [tagInput, setTagInput] = useState('');
    const [tags, setTags] = useState(existing?.tags || []);
    const [prompt, setPrompt] = useState(existing?.promptTemplate || '');
    const [refImages, setRefImages] = useState(existing?.referenceImages || []);
    const fileRef = useRef();

    const addTag = () => {
        const t = tagInput.trim().replace(/^#/, '');
        if (t && !tags.includes(t)) setTags([...tags, t]);
        setTagInput('');
    };

    const handleRefImages = async (files) => {
        const arr = [...files].slice(0, 10 - refImages.length);
        const dataUrls = await Promise.all(arr.map(readFileAsDataURL));
        setRefImages([...refImages, ...dataUrls]);
    };

    const handleSave = () => {
        if (!name.trim()) { showToast('캐릭터 이름을 입력해주세요', 'info'); return; }
        const data = { name: name.trim(), emoji, tags, promptTemplate: prompt, referenceImages: refImages };
        if (editId) updateCharacter(editId, data);
        else addCharacter(data);
        showToast(editId ? '캐릭터가 수정됐어요!' : '새 캐릭터가 추가됐어요! 🎉', 'success');
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal">
                <div className="modal-header">
                    <h2>{editId ? '캐릭터 수정' : '새 캐릭터 만들기'}</h2>
                    <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
                </div>

                {/* Emoji picker */}
                <div className="form-group">
                    <label className="form-label">대표 이모지</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {EMOJIS.map((e) => (
                            <button
                                key={e}
                                onClick={() => setEmoji(e)}
                                style={{
                                    fontSize: 24, padding: '6px 8px',
                                    borderRadius: 8,
                                    background: emoji === e ? 'var(--accent-glow)' : 'var(--bg-elevated)',
                                    border: `2px solid ${emoji === e ? 'var(--accent)' : 'transparent'}`,
                                    transition: 'all 0.15s',
                                }}
                            >
                                {e}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Name */}
                <div className="form-group">
                    <label className="form-label">캐릭터 이름 *</label>
                    <input
                        className="form-input"
                        placeholder="예: 떡볶이 토끼, 춤추는 판다"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                {/* Tags */}
                <div className="form-group">
                    <label className="form-label">태그</label>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                        <input
                            className="form-input"
                            style={{ flex: 1 }}
                            placeholder="#태그 입력 후 Enter"
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addTag()}
                        />
                        <button className="btn btn-ghost" onClick={addTag}><Plus size={16} /></button>
                    </div>
                    {tags.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {tags.map((t) => (
                                <TagBadge key={t} tag={t} onRemove={(t) => setTags(tags.filter((x) => x !== t))} />
                            ))}
                        </div>
                    )}
                </div>

                {/* Prompt Template */}
                <div className="form-group">
                    <label className="form-label">기본 프롬프트 템플릿</label>
                    <textarea
                        className="form-textarea form-input"
                        placeholder="예: 귀여운 토끼 캐릭터, 동일한 얼굴, 9:16, 밝은 배경 --v 6 --ar 9:16"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                    />
                </div>

                {/* Reference Images */}
                <div className="form-group">
                    <label className="form-label">참조 이미지 (최대 10장)</label>
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        multiple
                        style={{ display: 'none' }}
                        onChange={(e) => handleRefImages(e.target.files)}
                    />
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {refImages.map((src, i) => (
                            <div key={i} style={{ position: 'relative' }}>
                                <img
                                    src={src}
                                    style={{ width: 72, height: 72, borderRadius: 10, objectFit: 'cover', border: '1px solid var(--border)' }}
                                />
                                <button
                                    className="btn btn-danger btn-icon"
                                    style={{ position: 'absolute', top: -6, right: -6, padding: 3, fontSize: 10 }}
                                    onClick={() => setRefImages(refImages.filter((_, j) => j !== i))}
                                >
                                    <X size={10} />
                                </button>
                            </div>
                        ))}
                        {refImages.length < 10 && (
                            <button
                                onClick={() => fileRef.current.click()}
                                style={{
                                    width: 72, height: 72, borderRadius: 10,
                                    border: '2px dashed var(--border)',
                                    background: 'var(--bg-elevated)',
                                    color: 'var(--text-muted)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    transition: 'all var(--transition)',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
                                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                            >
                                <Plus size={20} />
                            </button>
                        )}
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn btn-ghost" onClick={onClose}>취소</button>
                    <button className="btn btn-primary" onClick={handleSave}>
                        {editId ? '저장하기' : '캐릭터 추가'}
                    </button>
                </div>
            </div>
        </div>
    );
}
