import { create } from 'zustand';

export const useUIStore = create((set) => ({
    searchQuery: '',
    filterTags: [],
    filterType: 'all',
    filterCharacter: 'all',
    toast: null,

    setSearch: (q) => set({ searchQuery: q }),
    toggleFilterTag: (tag) =>
        set((s) => ({
            filterTags: s.filterTags.includes(tag)
                ? s.filterTags.filter((t) => t !== tag)
                : [...s.filterTags, tag],
        })),
    clearFilters: () => set({ filterTags: [], filterType: 'all', filterCharacter: 'all', searchQuery: '' }),
    setFilterType: (t) => set({ filterType: t }),
    setFilterCharacter: (c) => set({ filterCharacter: c }),

    showToast: (message, type = 'info') => {
        set({ toast: { message, type } });
        setTimeout(() => set({ toast: null }), 2800);
    },
}));
