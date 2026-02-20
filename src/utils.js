/**
 * Reads a File object and resolves with a base64 data URL.
 */
export function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

/**
 * Auto-detect asset type from file MIME type.
 */
export function detectType(file) {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    return 'image';
}

/**
 * Collect all unique tags across an array of assets.
 */
export function collectAllTags(assets) {
    const set = new Set();
    assets.forEach((a) => (a.tags || []).forEach((t) => set.add(t)));
    return [...set].sort();
}

/**
 * Group assets by date (YYYY-MM-DD).
 */
export function groupByDate(assets) {
    return assets.reduce((acc, asset) => {
        const key = asset.date || asset.createdAt?.slice(0, 10) || 'Unknown';
        (acc[key] = acc[key] || []).push(asset);
        return acc;
    }, {});
}

/**
 * Simple text match across name, tags, promptText.
 */
export function filterAssets(assets, { query = '', tags = [], type = 'all', characterId = 'all' }) {
    const q = query.toLowerCase();
    return assets.filter((a) => {
        const matchesQuery =
            !q ||
            a.name?.toLowerCase().includes(q) ||
            a.promptText?.toLowerCase().includes(q) ||
            (a.tags || []).some((t) => t.toLowerCase().includes(q));
        const matchesTags = tags.length === 0 || tags.every((t) => (a.tags || []).includes(t));
        const matchesType = type === 'all' || a.type === type;
        const matchesChar = characterId === 'all' || a.characterId === characterId;
        return matchesQuery && matchesTags && matchesType && matchesChar;
    });
}

/**
 * Download a data URL as a file.
 */
export function downloadDataUrl(dataUrl, filename) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    a.click();
}

/**
 * Copy text to clipboard.
 */
export async function copyToClipboard(text) {
    await navigator.clipboard.writeText(text);
}

/**
 * Fake similarity score between two tag arrays (Jaccard).
 */
export function jaccardSimilarity(a, b) {
    const setA = new Set(a);
    const setB = new Set(b);
    const inter = [...setA].filter((x) => setB.has(x)).length;
    const union = new Set([...setA, ...setB]).size;
    return union === 0 ? 0 : inter / union;
}
