<template>
    <div class="container list-page">
        <div class="page-head">
            <div>
                <div class="section-eyebrow">Official Rankings</div>
                <h1 class="page-title">Demonlist</h1>
                <p class="page-sub">
                    {{ filteredDemons.length }} of {{ store.data.levels.length }} demons shown · Ranked by difficulty & completion points
                </p>
            </div>
            <div class="head-actions">
                <router-link to="/submit" class="btn btn-secondary btn-sm">
                    <ShieldCheck :size="15" />
                    <span>Submission Rules</span>
                </router-link>
            </div>
        </div>

        <!-- Filter & Search Controls -->
        <div class="panel controls-panel">
            <div class="controls-top">
                <div class="search-field">
                    <Search :size="16" class="field-icon" />
                    <input
                        v-model="searchQuery"
                        type="text"
                        class="input search-input"
                        placeholder="Filter by demon name, ID, creator, verifier, or victor..."
                        aria-label="Search demonlist"
                    />
                    <button
                        v-if="searchQuery"
                        type="button"
                        class="clear-btn"
                        @click="searchQuery = ''"
                        aria-label="Clear search"
                    >
                        <X :size="14" />
                    </button>
                </div>

                <div class="select-group">
                    <select v-model="creatorFilter" class="select" aria-label="Filter by creator or verifier">
                        <option value="all">All Creators / Verifiers</option>
                        <option v-for="person in peopleOptions" :key="person" :value="person">
                            {{ person }}
                        </option>
                    </select>

                    <select v-model="sortBy" class="select" aria-label="Sort demons">
                        <option value="rank-asc">Rank: #1 → Hardest First</option>
                        <option value="rank-desc">Rank: Easiest First</option>
                        <option value="records-desc">Most Completions</option>
                        <option value="points-desc">Highest Points</option>
                        <option value="name-asc">Name (A–Z)</option>
                        <option value="id-desc">Newest Level ID</option>
                    </select>
                </div>
            </div>

            <div class="controls-bottom">
                <div class="tier-tabs" role="tablist" aria-label="Difficulty tier filter">
                    <button
                        v-for="tab in tierTabs"
                        :key="tab.key"
                        type="button"
                        role="tab"
                        :aria-selected="tierFilter === tab.key"
                        class="filter-pill"
                        :class="{ 'is-active': tierFilter === tab.key }"
                        @click="tierFilter = tab.key"
                    >
                        <span>{{ tab.label }}</span>
                        <span class="pill-count mono">{{ tab.count }}</span>
                    </button>
                </div>

                <label class="toggle-check">
                    <input v-model="onlyWithVideo" type="checkbox" />
                    <span>Video proof only</span>
                </label>

                <button
                    v-if="hasActiveFilters"
                    type="button"
                    class="btn btn-ghost btn-sm"
                    @click="resetFilters"
                >
                    Reset filters
                </button>
            </div>
        </div>

        <!-- Loading Skeleton -->
        <div v-if="store.loading" class="panel table-panel">
            <div v-for="n in 8" :key="n" class="skeleton-row">
                <div class="skeleton-line" style="width: 44px; height: 22px;"></div>
                <div class="skeleton-line" style="width: 112px; height: 63px;"></div>
                <div style="flex: 1; display: flex; flex-direction: column; gap: 0.45rem;">
                    <div class="skeleton-line" style="width: 40%; height: 20px;"></div>
                    <div class="skeleton-line" style="width: 28%; height: 14px;"></div>
                </div>
            </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredDemons.length === 0" class="panel empty-state">
            <SearchX :size="32" />
            <h3>No demons match your filters</h3>
            <p>Try clearing your search term or switching back to all tiers.</p>
            <button type="button" class="btn btn-primary btn-sm" @click="resetFilters">
                Show All {{ store.data.levels.length }} Demons
            </button>
        </div>

        <!-- Modern Ranking List -->
        <div v-else class="demon-rows">
            <article
                v-for="demon in filteredDemons"
                :key="demon.path"
                class="panel demon-row"
            >
                <router-link :to="`/demon/${demon.slug}`" class="demon-row-main">
                    <div class="col-rank">
                        <span class="rank-num mono" :class="`rank-${demon.rank <= 3 ? demon.rank : 'std'}`">
                            #{{ demon.rank }}
                        </span>
                    </div>

                    <DemonThumbnail
                        :rank="demon.rank"
                        :id="demon.id"
                        :name="demon.name"
                        :thumbnail-url="demon.verificationMedia.thumbnailUrl"
                        :media-type="demon.verificationMedia.type"
                        :tier-tone="demon.tier.tone"
                        size="md"
                    />

                    <div class="col-info">
                        <div class="title-line">
                            <h2 class="demon-title">{{ demon.name }}</h2>
                            <span class="tier-pill" :class="`tier-${demon.tier.tone}`">
                                {{ demon.tier.shortLabel }}
                            </span>
                        </div>
                        <p class="demon-credits">
                            <span>By {{ demon.creatorsList.join(', ') }}</span>
                            <span class="sep">·</span>
                            <span>Verified by <strong>{{ demon.verifier }}</strong></span>
                        </p>
                        <div class="demon-sub-badges">
                            <span class="mono id-chip">ID {{ demon.id }}</span>
                            <span class="qual-chip">{{ demon.percentToQualifyNum }}% to qualify</span>
                            <span v-if="demon.records.length > 0" class="victor-chip">
                                Top: {{ demon.records[0].user }} ({{ demon.records[0].percent }}%)
                            </span>
                            <span v-if="demon.verificationMedia.type === 'youtube'" class="media-chip">
                                <Play :size="11" /> YouTube
                            </span>
                            <span v-else-if="demon.verificationMedia.type === 'medal'" class="media-chip">
                                <Video :size="11" /> Medal.tv
                            </span>
                        </div>
                    </div>

                    <div class="col-metrics">
                        <div class="metric">
                            <span class="metric-label">100% Score</span>
                            <span class="metric-val mono">{{ localize(demon.points) }}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">Records</span>
                            <span class="metric-val mono">{{ demon.records.length }}</span>
                        </div>
                    </div>

                    <div class="col-arrow" aria-hidden="true">
                        <ChevronRight :size="18" />
                    </div>
                </router-link>

                <button
                    type="button"
                    class="copy-id-btn"
                    :title="`Copy Level ID ${demon.id}`"
                    @click="copyId(demon.id)"
                >
                    <Copy :size="14" />
                </button>
            </article>
        </div>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { ChevronRight, Copy, Play, Search, SearchX, ShieldCheck, Video, X } from 'lucide-vue-next';
import { store } from '../lib/store.js';
import { localize } from '../lib/score.js';
import DemonThumbnail from '../components/DemonThumbnail.vue';

const searchQuery = ref('');
const tierFilter = ref('all');
const creatorFilter = ref('all');
const sortBy = ref('rank-asc');
const onlyWithVideo = ref(false);

const tierTabs = computed(() => {
    const lvls = store.data.levels;
    return [
        { key: 'all', label: 'All Demons', count: lvls.length },
        { key: 'top10', label: 'Top 10', count: lvls.filter((l) => l.rank <= 10).length },
        { key: 'main', label: 'Main (#1–75)', count: lvls.filter((l) => l.rank <= 75).length },
        {
            key: 'extended',
            label: 'Extended (#76–150)',
            count: lvls.filter((l) => l.rank > 75 && l.rank <= 150).length,
        },
        { key: 'legacy', label: 'Legacy (#151+)', count: lvls.filter((l) => l.rank > 150).length },
    ];
});

const peopleOptions = computed(() => {
    const map = new Map();
    store.data.levels.forEach((l) => {
        [l.author, l.verifier, ...l.creatorsList].filter(Boolean).forEach((name) => {
            const key = name.toLowerCase();
            if (!map.has(key)) map.set(key, name);
        });
    });
    return [...map.values()].sort((a, b) => a.localeCompare(b));
});

const hasActiveFilters = computed(
    () =>
        searchQuery.value.trim() !== '' ||
        tierFilter.value !== 'all' ||
        creatorFilter.value !== 'all' ||
        sortBy.value !== 'rank-asc' ||
        onlyWithVideo.value,
);

function resetFilters() {
    searchQuery.value = '';
    tierFilter.value = 'all';
    creatorFilter.value = 'all';
    sortBy.value = 'rank-asc';
    onlyWithVideo.value = false;
}

const filteredDemons = computed(() => {
    const q = searchQuery.value.trim().toLowerCase();
    const person = creatorFilter.value.toLowerCase();

    const list = store.data.levels.filter((demon) => {
        if (tierFilter.value === 'top10' && demon.rank > 10) return false;
        if (tierFilter.value === 'main' && demon.rank > 75) return false;
        if (tierFilter.value === 'extended' && (demon.rank <= 75 || demon.rank > 150)) return false;
        if (tierFilter.value === 'legacy' && demon.rank <= 150) return false;

        if (onlyWithVideo.value && demon.verificationMedia.type === 'none') return false;

        if (person !== 'all') {
            const participants = [demon.author, demon.verifier, ...demon.creatorsList]
                .filter(Boolean)
                .map((n) => n.toLowerCase());
            if (!participants.includes(person)) return false;
        }

        if (q) {
            const matchesName = demon.name.toLowerCase().includes(q);
            const matchesId = String(demon.id).includes(q);
            const matchesRank = `#${demon.rank}` === q || String(demon.rank) === q;
            const matchesCreator = demon.creatorsList.some((c) => c.toLowerCase().includes(q));
            const matchesVerifier = demon.verifier.toLowerCase().includes(q);
            const matchesVictor = demon.records.some((r) => r.user.toLowerCase().includes(q));
            if (!matchesName && !matchesId && !matchesRank && !matchesCreator && !matchesVerifier && !matchesVictor) {
                return false;
            }
        }

        return true;
    });

    const sorted = [...list];
    switch (sortBy.value) {
        case 'rank-desc':
            sorted.sort((a, b) => b.rank - a.rank);
            break;
        case 'records-desc':
            sorted.sort((a, b) => b.records.length - a.records.length || a.rank - b.rank);
            break;
        case 'points-desc':
            sorted.sort((a, b) => b.points - a.points || a.rank - b.rank);
            break;
        case 'name-asc':
            sorted.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'id-desc':
            sorted.sort((a, b) => Number(b.id) - Number(a.id));
            break;
        default:
            sorted.sort((a, b) => a.rank - b.rank);
    }

    return sorted;
});

async function copyId(id) {
    try {
        await navigator.clipboard.writeText(String(id));
        store.notify(`Copied Level ID ${id}`, 'success');
    } catch {
        store.notify(`Level ID: ${id}`, 'info');
    }
}
</script>

<style scoped>
.list-page {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.page-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
}

.page-title {
    font-size: clamp(1.75rem, 3vw, 2.35rem);
    font-weight: 700;
}

.page-sub {
    color: var(--text-secondary);
    font-size: 0.9rem;
    margin-top: 0.35rem;
}

.controls-panel {
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
}

.controls-top {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
}

.search-field {
    position: relative;
    flex: 1 1 280px;
}

.field-icon {
    position: absolute;
    left: 0.8rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-muted);
    pointer-events: none;
}

.search-input {
    padding-left: 2.35rem;
    padding-right: 2.2rem;
}

.clear-btn {
    position: absolute;
    right: 0.5rem;
    top: 50%;
    transform: translateY(-50%);
    border: none;
    background: transparent;
    color: var(--text-muted);
    cursor: pointer;
    padding: 0.25rem;
    display: grid;
    place-items: center;
}

.clear-btn:hover {
    color: var(--text-primary);
}

.select-group {
    display: flex;
    gap: 0.65rem;
    flex-wrap: wrap;
}

.select-group .select {
    width: auto;
    min-width: 195px;
}

.controls-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
}

.tier-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
}

.filter-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.36rem 0.72rem;
    border-radius: 999px;
    border: 1px solid var(--border-default);
    background: var(--bg-elevated);
    color: var(--text-secondary);
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 140ms ease;
}

.filter-pill:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
}

.filter-pill.is-active {
    background: var(--accent-soft);
    border-color: var(--accent-border);
    color: var(--accent);
    font-weight: 600;
}

.pill-count {
    font-size: 0.72rem;
    opacity: 0.85;
}

.toggle-check {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.82rem;
    color: var(--text-secondary);
    cursor: pointer;
    user-select: none;
}

.toggle-check input {
    accent-color: var(--accent);
    width: 15px;
    height: 15px;
    cursor: pointer;
}

.table-panel {
    padding: 0.75rem 1rem;
}

.skeleton-row {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding-block: 0.75rem;
    border-bottom: 1px solid var(--border-subtle);
}

.demon-rows {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
}

.demon-row {
    position: relative;
    display: flex;
    align-items: stretch;
    transition: border-color 150ms ease, transform 150ms ease, background-color 150ms ease;
}

.demon-row:hover {
    border-color: var(--accent-border);
    transform: translateY(-1px);
}

.demon-row-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.85rem 1rem;
}

.col-rank {
    width: 50px;
    flex-shrink: 0;
    text-align: center;
}

.rank-num {
    font-size: 1.05rem;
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

.rank-std {
    color: var(--text-primary);
}

.col-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.28rem;
}

.title-line {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    flex-wrap: wrap;
}

.demon-title {
    font-size: 1.08rem;
    font-weight: 700;
    color: var(--text-primary);
    overflow-wrap: anywhere;
}

.demon-credits {
    font-size: 0.82rem;
    color: var(--text-secondary);
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
}

.demon-credits strong {
    color: var(--text-primary);
    font-weight: 600;
}

.sep {
    opacity: 0.5;
}

.demon-sub-badges {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-top: 0.15rem;
}

.id-chip,
.qual-chip,
.victor-chip,
.media-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.28rem;
    font-size: 0.72rem;
    padding: 0.14rem 0.45rem;
    border-radius: 5px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    color: var(--text-muted);
}

.media-chip {
    color: var(--accent);
    border-color: var(--accent-border);
    background: var(--accent-soft);
}

.col-metrics {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    flex-shrink: 0;
}

.metric {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    min-width: 78px;
}

.metric-label {
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted);
}

.metric-val {
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--text-primary);
}

.col-arrow {
    color: var(--text-muted);
    flex-shrink: 0;
}

.copy-id-btn {
    border: none;
    border-left: 1px solid var(--border-subtle);
    background: transparent;
    color: var(--text-muted);
    padding-inline: 0.85rem;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 140ms ease, background-color 140ms ease;
    border-top-right-radius: var(--radius-lg);
    border-bottom-right-radius: var(--radius-lg);
}

.copy-id-btn:hover {
    color: var(--accent);
    background: var(--bg-hover);
}

@media (max-width: 820px) {
    .demon-row-main {
        flex-wrap: wrap;
        gap: 0.75rem;
    }

    .col-rank {
        width: auto;
        text-align: left;
    }

    .col-info {
        flex: 1 1 calc(100% - 190px);
    }

    .col-metrics {
        width: 100%;
        justify-content: flex-start;
        padding-top: 0.5rem;
        border-top: 1px solid var(--border-subtle);
    }

    .metric {
        align-items: flex-start;
    }

    .col-arrow {
        display: none;
    }
}

@media (max-width: 520px) {
    .select-group,
    .select-group .select {
        width: 100%;
    }

    .copy-id-btn {
        display: none;
    }
}
</style>
