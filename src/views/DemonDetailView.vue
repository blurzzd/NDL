<template>
    <div class="container detail-page">
        <div v-if="store.loading" class="panel" style="padding: 2rem;">
            <div class="skeleton-line" style="height: 36px; width: 45%; margin-bottom: 1rem;"></div>
            <div class="skeleton-line" style="height: 320px; width: 100%;"></div>
        </div>

        <div v-else-if="!demon" class="panel empty-state">
            <AlertTriangle :size="32" />
            <h2>Demon not found</h2>
            <p>We could not find a ranked demon matching "{{ route.params.slug }}".</p>
            <router-link to="/list" class="btn btn-primary btn-sm">Back to Demonlist</router-link>
        </div>

        <template v-else>
            <!-- Top Breadcrumb & Prev/Next Bar -->
            <div class="detail-topbar">
                <router-link to="/list" class="back-link">
                    <ArrowLeft :size="15" />
                    <span>Back to Demonlist</span>
                </router-link>

                <div class="adjacent-nav">
                    <router-link
                        v-if="prevDemon"
                        :to="`/demon/${prevDemon.slug}`"
                        class="btn btn-secondary btn-sm"
                    >
                        <ChevronLeft :size="14" />
                        <span>#{{ prevDemon.rank }} {{ prevDemon.name }}</span>
                    </router-link>
                    <router-link
                        v-if="nextDemon"
                        :to="`/demon/${nextDemon.slug}`"
                        class="btn btn-secondary btn-sm"
                    >
                        <span>#{{ nextDemon.rank }} {{ nextDemon.name }}</span>
                        <ChevronRight :size="14" />
                    </router-link>
                </div>
            </div>

            <!-- Main Header Card -->
            <section class="panel detail-hero">
                <div class="detail-hero-head">
                    <div class="detail-badges">
                        <span class="detail-rank mono" :class="`rank-${demon.rank <= 3 ? demon.rank : 'std'}`">
                            #{{ demon.rank }}
                        </span>
                        <span class="tier-pill" :class="`tier-${demon.tier.tone}`">
                            {{ demon.tier.label }}
                        </span>
                        <button type="button" class="id-copy-pill mono" @click="copyText(demon.id, 'Level ID')">
                            <span>ID: {{ demon.id }}</span>
                            <Copy :size="12" />
                        </button>
                    </div>

                    <h1 class="detail-title">{{ demon.name }}</h1>

                    <div class="credits-row">
                        <div class="credit-item">
                            <span class="credit-label">Creators</span>
                            <span class="credit-value">
                                <template v-for="(creator, idx) in demon.creatorsList" :key="creator">
                                    <router-link
                                        :to="`/player/${encodeURIComponent(creator)}`"
                                        class="player-link"
                                    >{{ creator }}</router-link><span v-if="idx < demon.creatorsList.length - 1">, </span>
                                </template>
                            </span>
                        </div>
                        <div class="credit-item">
                            <span class="credit-label">Verifier</span>
                            <router-link
                                :to="`/player/${encodeURIComponent(demon.verifier)}`"
                                class="credit-value player-link"
                            >
                                {{ demon.verifier }}
                            </router-link>
                        </div>
                        <div class="credit-item">
                            <span class="credit-label">Publisher</span>
                            <router-link
                                :to="`/player/${encodeURIComponent(demon.author)}`"
                                class="credit-value player-link"
                            >
                                {{ demon.author }}
                            </router-link>
                        </div>
                    </div>
                </div>

                <!-- Verification / Showcase Media -->
                <div class="detail-grid">
                    <div class="media-column">
                        <div class="media-frame">
                            <iframe
                                v-if="activeMedia.type === 'youtube'"
                                :src="activeMedia.embedUrl"
                                :title="`${demon.name} verification video`"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowfullscreen
                            ></iframe>

                            <div v-else-if="activeMedia.type === 'medal'" class="media-card-placeholder">
                                <div class="media-card-badge">
                                    <Video :size="20" />
                                    <span>Medal.tv Verification Clip</span>
                                </div>
                                <p>
                                    This verification is hosted on Medal.tv. Open the verified clip directly in a new tab.
                                </p>
                                <a
                                    :href="activeMedia.externalUrl"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="btn btn-primary"
                                >
                                    <span>Watch on Medal.tv</span>
                                    <ExternalLink :size="15" />
                                </a>
                            </div>

                            <div v-else class="media-card-placeholder">
                                <div class="media-card-badge">
                                    <Film :size="20" />
                                    <span>No Verification Video Archived</span>
                                </div>
                                <p>
                                    This demon currently has no YouTube or Medal.tv verification link recorded in the list archive.
                                </p>
                                <span class="mono archive-meta">Rank #{{ demon.rank }} · ID {{ demon.id }}</span>
                            </div>
                        </div>

                        <div v-if="demon.showcaseMedia.type !== 'none' || activeMedia.externalUrl" class="media-toolbar">
                            <div v-if="demon.showcaseMedia.type !== 'none'" class="showcase-toggle">
                                <button
                                    type="button"
                                    class="btn btn-sm"
                                    :class="!showShowcase ? 'btn-primary' : 'btn-secondary'"
                                    @click="showShowcase = false"
                                >
                                    Verification
                                </button>
                                <button
                                    type="button"
                                    class="btn btn-sm"
                                    :class="showShowcase ? 'btn-primary' : 'btn-secondary'"
                                    @click="showShowcase = true"
                                >
                                    Showcase
                                </button>
                            </div>
                            <a
                                v-if="activeMedia.externalUrl"
                                :href="activeMedia.externalUrl"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="btn btn-ghost btn-sm"
                            >
                                <span>Open original video link</span>
                                <ExternalLink :size="13" />
                            </a>
                        </div>
                    </div>

                    <!-- Stats Specs Panel -->
                    <div class="specs-column">
                        <div class="spec-grid">
                            <div class="spec-box">
                                <span class="spec-label">100% Completion Points</span>
                                <span class="spec-val mono accent">{{ localize(demon.points) }}</span>
                            </div>
                            <div class="spec-box">
                                <span class="spec-label">Qualifies At</span>
                                <span class="spec-val mono">{{ qualificationLabel }}</span>
                            </div>
                            <div class="spec-box">
                                <span class="spec-label">Level ID</span>
                                <button
                                    type="button"
                                    class="spec-copy mono"
                                    @click="copyText(demon.id, 'Level ID')"
                                >
                                    <span>{{ demon.id }}</span>
                                    <Copy :size="13" />
                                </button>
                            </div>
                            <div class="spec-box">
                                <span class="spec-label">Password</span>
                                <button
                                    type="button"
                                    class="spec-copy mono"
                                    @click="copyText(demon.passwordDisplay, 'Password')"
                                >
                                    <span>{{ demon.passwordDisplay }}</span>
                                    <Copy :size="13" />
                                </button>
                            </div>
                            <div class="spec-box">
                                <span class="spec-label">Video Proof Rule</span>
                                <span class="spec-val">{{ demon.videoDisplay }}</span>
                            </div>
                            <div class="spec-box">
                                <span class="spec-label">Recorded Clears</span>
                                <span class="spec-val mono">{{ demon.records.length }}</span>
                            </div>
                        </div>

                        <div v-if="partialPoints !== null" class="partial-box">
                            <span class="spec-label">Minimum Qualification Points ({{ demon.percentToQualifyNum }}%)</span>
                            <span class="mono partial-pts">+{{ localize(partialPoints) }} pts</span>
                        </div>

                        <router-link to="/submit" class="btn btn-secondary submit-record-btn">
                            <Send :size="14" />
                            <span>Submit a Record for This Level</span>
                        </router-link>
                    </div>
                </div>
            </section>

            <!-- Records Table -->
            <section class="panel records-panel">
                <div class="records-head">
                    <div>
                        <div class="section-eyebrow">Verified Victors</div>
                        <h2>Records ({{ demon.records.length }})</h2>
                        <p class="qual-note">
                            <template v-if="demon.rank <= 75">
                                <strong>{{ demon.percentToQualifyNum }}%</strong> or better to qualify
                            </template>
                            <template v-else-if="demon.rank <= 150">
                                <strong>100%</strong> or better to qualify
                            </template>
                            <template v-else>
                                This legacy level does not accept new records.
                            </template>
                        </p>
                    </div>

                    <input
                        v-if="demon.records.length > 3"
                        v-model="recordSearch"
                        type="text"
                        class="input record-filter"
                        placeholder="Filter victor..."
                        aria-label="Filter records by player"
                    />
                </div>

                <div v-if="filteredRecords.length === 0" class="empty-state" style="padding: 2rem 1rem;">
                    <p v-if="demon.records.length === 0">
                        No completion records submitted yet besides {{ demon.verifier }}'s verification.
                    </p>
                    <p v-else>No records matched "{{ recordSearch }}".</p>
                </div>

                <div v-else class="records-table-wrap">
                    <table class="records-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Player</th>
                                <th>Progress</th>
                                <th>Points</th>
                                <th>Device</th>
                                <th class="align-right">Proof</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(record, index) in filteredRecords" :key="`${record.user}-${index}`">
                                <td class="mono muted-col">{{ index + 1 }}</td>
                                <td>
                                    <router-link
                                        :to="`/player/${encodeURIComponent(record.user)}`"
                                        class="victor-link"
                                    >
                                        {{ record.user }}
                                    </router-link>
                                </td>
                                <td>
                                    <span class="percent-pill mono" :class="{ full: record.percent >= 100 }">
                                        {{ record.percent }}%
                                    </span>
                                </td>
                                <td class="mono pts-col">+{{ localize(record.points) }}</td>
                                <td>
                                    <span v-if="record.mobile" class="device-chip">
                                        <Smartphone :size="12" /> Mobile
                                    </span>
                                    <span v-if="record.hz" class="device-chip mono">
                                        {{ record.hz }}Hz
                                    </span>
                                    <span v-if="!record.mobile && !record.hz" class="muted-col">—</span>
                                </td>
                                <td class="align-right">
                                    <ProofBadge
                                        :proof="record.proof"
                                        @preview-image="previewSrc = $event"
                                    />
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

            <!-- Related Demons -->
            <section v-if="relatedDemons.length > 0" class="related-section">
                <div class="section-header">
                    <div>
                        <div class="section-eyebrow">Explore Nearby</div>
                        <h2 class="section-title">Neighboring & Related Demons</h2>
                    </div>
                </div>
                <div class="related-grid">
                    <router-link
                        v-for="rel in relatedDemons"
                        :key="rel.path"
                        :to="`/demon/${rel.slug}`"
                        class="panel related-card"
                    >
                        <span class="mono related-rank">#{{ rel.rank }}</span>
                        <div class="related-info">
                            <span class="related-name">{{ rel.name }}</span>
                            <span class="related-sub">by {{ rel.creatorsList.join(', ') }} · {{ localize(rel.points) }} pts</span>
                        </div>
                        <ChevronRight :size="16" class="related-arrow" />
                    </router-link>
                </div>
            </section>
        </template>

        <ImagePreviewModal :src="previewSrc" @close="previewSrc = ''" />
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
    AlertTriangle,
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    Copy,
    ExternalLink,
    Film,
    Send,
    Smartphone,
    Video,
} from 'lucide-vue-next';
import { store } from '../lib/store.js';
import { findLevelBySlug } from '../lib/content.js';
import { localize, score } from '../lib/score.js';
import ProofBadge from '../components/ProofBadge.vue';
import ImagePreviewModal from '../components/ImagePreviewModal.vue';

const route = useRoute();
const showShowcase = ref(false);
const recordSearch = ref('');
const previewSrc = ref('');

watch(
    () => route.params.slug,
    () => {
        showShowcase.value = false;
        recordSearch.value = '';
    },
);

const demon = computed(() => findLevelBySlug(store.data.levels, route.params.slug));

watch(
    demon,
    (lvl) => {
        if (lvl) {
            document.title = `#${lvl.rank} ${lvl.name} · NDL`;
        }
    },
    { immediate: true },
);

const prevDemon = computed(() => {
    if (!demon.value) return null;
    return store.data.levels.find((l) => l.rank === demon.value.rank - 1) || null;
});

const nextDemon = computed(() => {
    if (!demon.value) return null;
    return store.data.levels.find((l) => l.rank === demon.value.rank + 1) || null;
});

const activeMedia = computed(() => {
    if (!demon.value) return { type: 'none' };
    if (showShowcase.value && demon.value.showcaseMedia.type !== 'none') {
        return demon.value.showcaseMedia;
    }
    return demon.value.verificationMedia;
});

const qualificationLabel = computed(() => {
    if (!demon.value) return '100%';
    if (demon.value.rank <= 75) return `${demon.value.percentToQualifyNum}%`;
    if (demon.value.rank <= 150) return '100%';
    return 'Legacy';
});

const partialPoints = computed(() => {
    if (!demon.value) return null;
    if (demon.value.rank > 75 || demon.value.percentToQualifyNum >= 100) return null;
    return score(demon.value.rank, demon.value.percentToQualifyNum, demon.value.percentToQualifyNum);
});

const filteredRecords = computed(() => {
    if (!demon.value) return [];
    const q = recordSearch.value.trim().toLowerCase();
    if (!q) return demon.value.records;
    return demon.value.records.filter((r) => r.user.toLowerCase().includes(q));
});

const relatedDemons = computed(() => {
    if (!demon.value) return [];
    const cur = demon.value;
    const picked = new Map();

    // Neighbor ranks
    store.data.levels
        .filter((l) => l.path !== cur.path && Math.abs(l.rank - cur.rank) <= 2)
        .forEach((l) => picked.set(l.path, l));

    // Same verifier or creator
    store.data.levels
        .filter(
            (l) =>
                l.path !== cur.path &&
                (l.verifier.toLowerCase() === cur.verifier.toLowerCase() ||
                    l.author.toLowerCase() === cur.author.toLowerCase()),
        )
        .slice(0, 4)
        .forEach((l) => picked.set(l.path, l));

    return [...picked.values()].slice(0, 4);
});

async function copyText(value, label) {
    try {
        await navigator.clipboard.writeText(String(value));
        store.notify(`Copied ${label}: ${value}`, 'success');
    } catch {
        store.notify(`${label}: ${value}`, 'info');
    }
}
</script>

<style scoped>
.detail-page {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.detail-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
}

.back-link {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text-secondary);
}

.back-link:hover {
    color: var(--accent);
}

.adjacent-nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}

.adjacent-nav .btn {
    max-width: 230px;
}

.adjacent-nav .btn span {
    overflow: hidden;
    text-overflow: ellipsis;
}

.detail-hero {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.detail-badges {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.65rem;
    margin-bottom: 0.75rem;
}

.detail-rank {
    font-size: 1.35rem;
    font-weight: 700;
}

.rank-1 {
    color: var(--tier-amber);
}

.rank-2 {
    color: #cbd5e1;
}

.rank-3 {
    color: #f59e0b;
}

.id-copy-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.24rem 0.6rem;
    border-radius: 999px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-default);
    color: var(--text-secondary);
    font-size: 0.74rem;
    cursor: pointer;
}

.id-copy-pill:hover {
    border-color: var(--accent-border);
    color: var(--accent);
}

.detail-title {
    font-size: clamp(1.85rem, 3.6vw, 2.75rem);
    font-weight: 700;
    margin-bottom: 1rem;
    overflow-wrap: anywhere;
}

.credits-row {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem 2.5rem;
}

.credit-item {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
}

.credit-label {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-muted);
    font-weight: 600;
}

.credit-value {
    font-size: 0.95rem;
    font-weight: 600;
}

.player-link {
    color: var(--text-primary);
    transition: color 130ms ease;
}

.player-link:hover {
    color: var(--accent);
    text-decoration: underline;
}

.detail-grid {
    display: grid;
    grid-template-columns: 1.35fr 0.95fr;
    gap: 1.5rem;
    align-items: start;
}

.media-column {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.media-frame {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: var(--radius-md);
    overflow: hidden;
    background: var(--bg-canvas);
    border: 1px solid var(--border-default);
}

.media-frame iframe {
    width: 100%;
    height: 100%;
    border: none;
}

.media-card-placeholder {
    height: 100%;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 0.85rem;
    background:
        linear-gradient(to right, var(--border-subtle) 1px, transparent 1px),
        linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px),
        var(--bg-elevated);
    background-size: 24px 24px;
}

.media-card-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.45rem 0.9rem;
    border-radius: 999px;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 0.95rem;
}

.media-card-placeholder p {
    max-width: 38ch;
    font-size: 0.85rem;
    color: var(--text-secondary);
}

.archive-meta {
    font-size: 0.75rem;
    color: var(--text-muted);
}

.media-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
}

.showcase-toggle {
    display: flex;
    gap: 0.45rem;
}

.specs-column {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.spec-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
}

.spec-box {
    padding: 0.9rem 1rem;
    border-radius: var(--radius-md);
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.spec-label {
    font-size: 0.72rem;
    color: var(--text-muted);
    font-weight: 500;
}

.spec-val {
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--text-primary);
}

.spec-val.accent {
    color: var(--accent);
}

.spec-copy {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    border: none;
    background: transparent;
    padding: 0;
    font-size: 1rem;
    font-weight: 700;
    cursor: pointer;
    text-align: left;
}

.spec-copy:hover {
    color: var(--accent);
}

.partial-box {
    padding: 0.85rem 1rem;
    border-radius: var(--radius-md);
    background: var(--accent-soft);
    border: 1px solid var(--accent-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
}

.partial-pts {
    font-weight: 700;
    color: var(--accent);
}

.submit-record-btn {
    width: 100%;
}

.records-panel {
    padding: 1.5rem;
}

.records-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1.25rem;
    flex-wrap: wrap;
}

.records-head h2 {
    font-size: 1.35rem;
    font-weight: 700;
}

.qual-note {
    font-size: 0.85rem;
    color: var(--text-secondary);
    margin-top: 0.25rem;
}

.record-filter {
    max-width: 240px;
}

.records-table-wrap {
    overflow-x: auto;
}

.records-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 540px;
}

.records-table th {
    text-align: left;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-muted);
    padding: 0.65rem 0.75rem;
    border-bottom: 1px solid var(--border-default);
}

.records-table td {
    padding: 0.85rem 0.75rem;
    border-bottom: 1px solid var(--border-subtle);
    font-size: 0.9rem;
    vertical-align: middle;
}

.records-table tbody tr:hover {
    background: var(--bg-hover);
}

.records-table th.align-right,
.align-right {
    text-align: right;
}

.muted-col {
    color: var(--text-muted);
    font-size: 0.8rem;
}

.victor-link {
    font-weight: 600;
    color: var(--text-primary);
}

.victor-link:hover {
    color: var(--accent);
    text-decoration: underline;
}

.percent-pill {
    display: inline-block;
    padding: 0.18rem 0.5rem;
    border-radius: 6px;
    font-size: 0.78rem;
    font-weight: 700;
    background: var(--bg-elevated);
    border: 1px solid var(--border-default);
}

.percent-pill.full {
    background: var(--success-soft);
    color: var(--success);
    border-color: rgba(34, 197, 94, 0.3);
}

.pts-col {
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--accent);
}

.device-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.74rem;
    padding: 0.16rem 0.45rem;
    border-radius: 5px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    margin-right: 0.25rem;
}

.related-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
}

.related-card {
    padding: 0.9rem 1rem;
    display: flex;
    align-items: center;
    gap: 0.9rem;
    transition: border-color 140ms ease, transform 140ms ease;
}

.related-card:hover {
    border-color: var(--accent-border);
    transform: translateY(-1px);
}

.related-rank {
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--accent);
    flex-shrink: 0;
}

.related-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}

.related-name {
    font-weight: 700;
    font-size: 0.95rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.related-sub {
    font-size: 0.78rem;
    color: var(--text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.related-arrow {
    color: var(--text-muted);
    flex-shrink: 0;
}

@media (max-width: 960px) {
    .detail-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 640px) {
    .detail-hero,
    .records-panel {
        padding: 1rem;
    }

    .spec-grid,
    .related-grid {
        grid-template-columns: 1fr;
    }

    .record-filter {
        max-width: none;
    }
}
</style>
