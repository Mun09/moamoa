import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const TAG_COLORS = ['purple', 'pink', 'blue', 'green', 'orange'];
const getTagColor = (tag) => {
  let hash = 0;
  for (let c of tag) hash = (hash * 31 + c.charCodeAt(0)) % TAG_COLORS.length;
  return TAG_COLORS[hash];
};

export const useCharacterStore = create(
  persist(
    (set, get) => ({
      characters: [],

      addCharacter: (data) => {
        const id = crypto.randomUUID();
        set((s) => ({
          characters: [
            ...s.characters,
            {
              id,
              name: data.name,
              emoji: data.emoji || '🐰',
              tags: data.tags || [],
              promptTemplate: data.promptTemplate || '',
              referenceImages: data.referenceImages || [],
              createdAt: new Date().toISOString(),
            },
          ],
        }));
        return id;
      },

      updateCharacter: (id, data) =>
        set((s) => ({
          characters: s.characters.map((c) =>
            c.id === id ? { ...c, ...data } : c
          ),
        })),

      deleteCharacter: (id) =>
        set((s) => ({
          characters: s.characters.filter((c) => c.id !== id),
        })),

      getCharacter: (id) => get().characters.find((c) => c.id === id),
    }),
    { name: 'moamoa-characters' }
  )
);

export { getTagColor };
