import { getTagColor } from '../store/characterStore';
import { X } from 'lucide-react';

export default function TagBadge({ tag, onRemove, onClick, active }) {
    const color = getTagColor(tag);
    return (
        <span
            className={`tag tag-${color}${active ? ' tag-active' : ''}`}
            onClick={onClick}
            style={onClick ? { cursor: 'pointer' } : {}}
        >
            #{tag}
            {onRemove && (
                <X
                    size={10}
                    style={{ cursor: 'pointer', opacity: 0.7 }}
                    onClick={(e) => { e.stopPropagation(); onRemove(tag); }}
                />
            )}
        </span>
    );
}
