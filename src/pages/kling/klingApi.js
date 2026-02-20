// Kling API base — proxied through Vite → api-singapore.klingai.com
export const KLING_BASE = '/kling-api';

/** Generate Kling JWT using Web Crypto API (HS256, no external deps) */
export async function generateKlingJWT(accessKey, secretKey) {
    const now = Math.floor(Date.now() / 1000);
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = { iss: accessKey, exp: now + 1800, nbf: now - 5 };

    const b64url = (obj) =>
        btoa(JSON.stringify(obj))
            .replace(/=/g, '')
            .replace(/\+/g, '-')
            .replace(/\//g, '_');

    const signingInput = `${b64url(header)}.${b64url(payload)}`;
    const keyData = new TextEncoder().encode(secretKey);
    const msgData = new TextEncoder().encode(signingInput);

    const cryptoKey = await crypto.subtle.importKey(
        'raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', cryptoKey, msgData);
    const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig)))
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');

    return `${signingInput}.${sigB64}`;
}

export async function klingFetch(path, accessKey, secretKey, options = {}) {
    const token = await generateKlingJWT(accessKey, secretKey);
    const res = await fetch(`${KLING_BASE}${path}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
    });
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { error: text }; }
    if (!res.ok) throw new Error(`Kling ${res.status}: ${data?.message || text}`);
    return data;
}

// Base64 data URL → base64 string only
export function dataUrlToBase64(dataUrl) {
    return dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
}

export const STATUS_COLOR = { succeed: '#86efac', processing: '#fbbf24', failed: '#f87171', submitted: '#a78bfa' };
export const STATUS_LABEL = { succeed: '완료 ✅', processing: '처리중 ⏳', failed: '실패 ❌', submitted: '대기중 🕐' };

// Camera control presets
export const CAMERA_TYPES = [
    { value: 'zoom_in', label: '줌 인 (Zoom In)' },
    { value: 'zoom_out', label: '줌 아웃 (Zoom Out)' },
    { value: 'pan_left', label: '패닝 좌 (Pan Left)' },
    { value: 'pan_right', label: '패닝 우 (Pan Right)' },
    { value: 'tilt_up', label: '틸트 업 (Tilt Up)' },
    { value: 'tilt_down', label: '틸트 다운 (Tilt Down)' },
    { value: 'roll_clockwise', label: '롤 시계방향' },
    { value: 'roll_counterclockwise', label: '롤 반시계방향' },
    { value: 'horizontal_left', label: '수평 이동 좌' },
    { value: 'horizontal_right', label: '수평 이동 우' },
    { value: 'vertical_up', label: '수직 이동 상' },
    { value: 'vertical_down', label: '수직 이동 하' },
    { value: 'master_shot', label: '마스터샷 (자동)' },
];

export const VIDEO_EFFECT_SCENES = [
    { value: 'hug', label: '🤗 포옹 (Hug)' },
    { value: 'kiss', label: '💋 키스 (Kiss)' },
    { value: 'heart_gesture', label: '🤍 하트 제스처' },
    { value: 'bloom', label: '🌸 블룸 (Bloom)' },
    { value: 'dissolution_of_person', label: '✨ 인물 소멸' },
    { value: 'squish', label: '💥 스쿼시' },
    { value: 'expansion_of_joy', label: '😄 기쁨의 확장' },
    { value: 'dizziness', label: '💫 어지러움' },
    { value: 'crush', label: '🪨 크러시' },
    { value: 'eye_zoom', label: '👁️ 눈 줌인' },
    { value: 'jelly', label: '🍮 젤리' },
    { value: 'tail_spin', label: '🌀 테일 스핀' },
    { value: 'birthday', label: '🎂 생일' },
    { value: 'season_change', label: '🍂 계절 변화' },
    { value: 'hatching', label: '🐣 부화' },
];

export const TTS_VOICES = [
    { value: 'female_1', label: '여성 1 (일반)' },
    { value: 'female_2', label: '여성 2 (부드러움)' },
    { value: 'male_1', label: '남성 1 (일반)' },
    { value: 'male_2', label: '남성 2 (깊은 목소리)' },
    { value: 'cute_girl', label: '귀여운 소녀' },
    { value: 'announcer', label: '아나운서' },
    { value: 'elderly_male', label: '노인 남성' },
    { value: 'elderly_female', label: '노인 여성' },
];
