import { useUIStore } from '../store/uiStore';
import { CheckCircle, Info } from 'lucide-react';

export default function Toast() {
    const toast = useUIStore((s) => s.toast);
    if (!toast) return null;

    const Icon = toast.type === 'success' ? CheckCircle : Info;

    return (
        <div className={`toast toast-${toast.type}`}>
            <Icon size={16} />
            {toast.message}
        </div>
    );
}
