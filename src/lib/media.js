/**
 * Safely parse YouTube ID from genuine YouTube URLs only.
 * Fixes the original regex bug that mistakenly parsed `.tv/` in Medal.tv links.
 */
export function getYoutubeIdFromUrl(url) {
    if (!url || typeof url !== 'string') return '';
    let parsed;
    try {
        parsed = new URL(url.trim());
    } catch {
        return '';
    }

    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
        const id = parsed.pathname.split('/').filter(Boolean)[0] || '';
        return /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : '';
    }

    if (
        host === 'youtube.com' ||
        host === 'm.youtube.com' ||
        host === 'youtube-nocookie.com'
    ) {
        const vParam = parsed.searchParams.get('v');
        if (vParam && /^[A-Za-z0-9_-]{6,20}$/.test(vParam)) {
            return vParam;
        }
        const parts = parsed.pathname.split('/').filter(Boolean);
        if (
            parts.length >= 2 &&
            ['embed', 'shorts', 'live', 'v'].includes(parts[0]) &&
            /^[A-Za-z0-9_-]{6,20}$/.test(parts[1])
        ) {
            return parts[1];
        }
    }

    return '';
}

function parseStartSeconds(url) {
    try {
        const parsed = new URL(url.trim());
        const t = parsed.searchParams.get('t') || parsed.searchParams.get('start');
        if (!t) return 0;
        const match = String(t).match(/^(\d+)s?$/);
        if (match) return Number(match[1]);
        let total = 0;
        const h = t.match(/(\d+)h/);
        const m = t.match(/(\d+)m/);
        const s = t.match(/(\d+)s/);
        if (h) total += Number(h[1]) * 3600;
        if (m) total += Number(m[1]) * 60;
        if (s) total += Number(s[1]);
        return total;
    } catch {
        return 0;
    }
}

export function getThumbnailFromId(id) {
    if (!id) return '';
    return `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
}

export function embed(video) {
    const id = getYoutubeIdFromUrl(video);
    if (!id) return '';
    const start = parseStartSeconds(video);
    const qs = start > 0 ? `?start=${start}&rel=0` : '?rel=0';
    return `https://www.youtube-nocookie.com/embed/${id}${qs}`;
}

export function parseProofUrl(rawUrl) {
    const url = typeof rawUrl === 'string' ? rawUrl.trim() : '';
    if (!url || url.toLowerCase() === 'none') {
        return {
            type: 'none',
            label: 'No proof link',
            externalUrl: '',
            id: '',
            embedUrl: '',
            thumbnailUrl: '',
        };
    }

    let parsed;
    try {
        parsed = new URL(url);
    } catch {
        return {
            type: 'none',
            label: 'Unavailable',
            externalUrl: '',
            id: '',
            embedUrl: '',
            thumbnailUrl: '',
        };
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
        return {
            type: 'none',
            label: 'Unavailable',
            externalUrl: '',
            id: '',
            embedUrl: '',
            thumbnailUrl: '',
        };
    }

    const ytId = getYoutubeIdFromUrl(url);
    if (ytId) {
        return {
            type: 'youtube',
            label: 'YouTube Video',
            externalUrl: url,
            id: ytId,
            embedUrl: embed(url),
            thumbnailUrl: getThumbnailFromId(ytId),
        };
    }

    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'medal.tv' || host.endsWith('.medal.tv')) {
        return {
            type: 'medal',
            label: 'Medal.tv Clip',
            externalUrl: url,
            id: '',
            embedUrl: '',
            thumbnailUrl: '',
        };
    }

    const pathLower = parsed.pathname.toLowerCase();
    if (
        host === 'cdn.discordapp.com' ||
        host === 'media.discordapp.net' ||
        /\.(png|jpe?g|webp|gif)$/i.test(pathLower)
    ) {
        return {
            type: 'image',
            label: 'Photo Proof',
            externalUrl: url,
            id: '',
            embedUrl: '',
            thumbnailUrl: '',
        };
    }

    return {
        type: 'external',
        label: host,
        externalUrl: url,
        id: '',
        embedUrl: '',
        thumbnailUrl: '',
    };
}

export function shuffle(array) {
    const arr = [...array];
    let currentIndex = arr.length;
    while (currentIndex !== 0) {
        const randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [arr[currentIndex], arr[randomIndex]] = [
            arr[randomIndex],
            arr[currentIndex],
        ];
    }
    return arr;
}
