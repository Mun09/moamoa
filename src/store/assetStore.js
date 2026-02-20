import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const ASSET_TYPES = {
    IMAGE: 'image',
    VIDEO: 'video',
    PROMPT: 'prompt',
    LINK: 'link',
};

const pad = (n) => String(n).padStart(2, '0');
const dateTag = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const useAssetStore = create(
    persist(
        (set, get) => ({
            assets: [],

            addAsset: (data) => {
                const existing = get().assets.filter(
                    (a) => a.characterId === data.characterId && a.type === data.type
                );
                const version = `v${existing.length + 1}`;
                const date = dateTag();
                const id = crypto.randomUUID();
                const asset = {
                    id,
                    characterId: data.characterId || null,
                    type: data.type,
                    name: data.name || `${date}_${version}`,
                    dataUrl: data.dataUrl || null,
                    url: data.url || null,
                    promptText: data.promptText || null,
                    tags: data.tags || [],
                    version,
                    date,
                    createdAt: new Date().toISOString(),
                };
                set((s) => ({ assets: [asset, ...s.assets] }));
                return id;
            },

            deleteAsset: (id) =>
                set((s) => ({ assets: s.assets.filter((a) => a.id !== id) })),

            updateAsset: (id, data) =>
                set((s) => ({
                    assets: s.assets.map((a) => (a.id === id ? { ...a, ...data } : a)),
                })),

            getAssetsByCharacter: (characterId) =>
                get().assets.filter((a) => a.characterId === characterId),
        }),
        { name: 'moamoa-assets' }
    )
);
