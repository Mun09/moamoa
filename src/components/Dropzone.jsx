import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image, Video, FileText, Link } from 'lucide-react';

export default function Dropzone({ onFiles, accept, label, hint }) {
    const onDrop = useCallback((files) => {
        if (files.length) onFiles(files);
    }, [onFiles]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: accept || { 'image/*': [], 'video/*': [] },
        multiple: true,
    });

    return (
        <div {...getRootProps()} className={`dropzone${isDragActive ? ' active' : ''}`}>
            <input {...getInputProps()} />
            <Upload size={36} />
            <h3>{isDragActive ? '놓아주세요!' : (label || '파일을 드래그하거나 클릭해서 업로드')}</h3>
            <p>{hint || '이미지·영상·프롬프트 텍스트 파일 지원'}</p>
            <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                {[Image, Video, FileText, Link].map((Icon, i) => (
                    <span key={i} className="type-icon" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', width: 32, height: 32 }}>
                        <Icon size={14} />
                    </span>
                ))}
            </div>
        </div>
    );
}
