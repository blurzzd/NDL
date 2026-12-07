<template>
    <div class="container leaderboard-page">
        <div class="page-head">
            <div>
                <div class="section-eyebrow">Global Standings</div>
                <h1 class="page-title">Leaderboard</h1>
                <p class="page-sub">
                    {{ store.data.stats.totalPlayers }} players ranked by NDL verification and completion points
                </p>
            </div>
            <router-link to="/submit" class="btn btn-secondary btn-sm">
                <Calculator :size="15" />
                <span>Points Formula</span>
            </router-link>
        </div>

        <!-- Top 3 Podium -->
        <section v-if="!store.loading && podiumPlayers.length > 0" class="podium-grid" aria-label="Top 3 Players">
            <router-link
                v-for="p in podiumPlayers"
                :key="p.user"
                :to="`/player/${encodeURIComponent(p.user)}`"
                class="panel podium-card"
                :class="`podium-${p.rank}`"
            >
                <div class="podium-top">
                    <span class="podium-badge mono">#{{ p.rank }}</span>
                    <span class="podium-score mono">{{ localize(p.total) }} pts</span>
                </div>
                <div class="podium-name">{{ p.user }}</div>
                <div class="podium-stats">
                    <span>{{ p.verified.length }} verified</span>
                    <span>·</span>
                    <span>{{ p.completed.length }} completed</span>
                    <template v-if="p.hardestLevel">
                        <span>·</span>
                        <span>Hardest #{{ p.hardestRank }}</span>
                    </template>
                </div>
            </router-link>
        </section>

        <!-- Search & Sort Toolbar -->
        <div class="panel toolbar">
            <div class="search-field">
                <Search :size="16" class="field-icon" />
                <input
                    v-model="searchQuery"
                    type="text"
                    class="input search-input"
                    placeholder="Search players by username..."
                    aria-label="Search players"
                />
            </div>

            <select v-model="sortBy" class="select sort-select" aria-label="Sort players">
                <option value="total-desc">Total Score (Highest)</option>
                <option value="clears-desc">Total Clears (Most)</option>
                <option value="verified-desc">Verified Count (Most)</option>
                <option value="hardest-asc">Hardest Rank (#1 Best)</option>
                <option value="name-asc">Username (A–Z)</option>
            </select>
        </div>

        <div v-if="store.loading" class="panel" style="padding: 1.5rem;">
            <div v-for="n in 6" :key="n" class="skeleton-line" style="height: 44px; margin-bottom: 0.65rem;"></div>
        </div>

        <div v-else-if="filteredPlayers.length === 0" class="panel empty-state">
            <Users :size="30" />
            <h3>No players found</h3>
            <p>No player matched "{{ searchQuery }}".</p>
            <button type="button" class="btn btn-primary btn-sm" @click="searchQuery = ''">Clear Search</button>
        </div>

        <!-- Split Leaderboard + Inspector -->
        <div v-else class="board-layout">
            <div class="panel board-list-panel">
                <button
                    v-for="player in filteredPlayers"
                    :key="player.user"
                    type="button"
                    class="board-row"
                    :class="{ 'is-selected': selectedPlayer?.user === player.user }"
                    @click="selectedUsername = player.user"
                >
                    <span class="row-rank mono" :class="`rank-${player.rank <= 3 ? player.rank : 'std'}`">
                        #{{ player.rank }}
                    </span>
                    <span class="row-user">
                        <span class="row-name">{{ player.user }}</span>
                        <span class="row-sub">
                            {{ player.verified.length }}V · {{ player.completed.length }}C
                            <template v-if="player.hardestRank"> · Hardest #{{ player.hardestRank }}</template>
                        </span>
                    </span>
                    <span class="row-score mono">{{ localize(player.total) }}</span>
                </button>
            </div>

            <!-- Selected Player Preview -->
            <aside v-if="selectedPlayer" class="panel inspector-panel">
                <div class="inspector-head">
                    <div>
                        <div class="inspector-badges">
                            <span class="tier-pill tier-teal mono">Rank #{{ selectedPlayer.rank }}</span>
                            <span class="mono inspector-rate">
                                {{ selectedPlayer.totalClears }}/{{ store.data.stats.totalDemons }} cleared ({{ selectedPlayer.completionRate }}%)
                            </span>
                        </div>
                        <h2 class="inspector-name">{{ selectedPlayer.user }}</h2>
                        <div class="inspector-score mono">{{ localize(selectedPlayer.total) }} points</div>
                    </div>

                    <router-link
                        :to="`/player/${encodeURIComponent(selectedPlayer.user)}`"
                        class="btn btn-primary btn-sm"
                    >
                        <span>Full Profile</span>
                        <ArrowRight :size="14" />
                    </router-link>
                </div>

                <div class="inspector-kpis">
                    <div class="kpi">
                        <span class="kpi-label">Verified</span>
                        <span class="kpi-val mono">{{ selectedPlayer.verified.length }}</span>
                    </div>
                    <div class="kpi">
                        <span class="kpi-label">Completed</span>
                        <span class="kpi-val mono">{{ selectedPlayer.completed.length }}</span>
                    </div>
                    <div class="kpi">
                        <span class="kpi-label">Progressed</span>
                        <span class="kpi-val mono">{{ selectedPlayer.progressed.length }}</span>
                    </div>
                    <div class="kpi">
                        <span class="kpi-label">Hardest</span>
                        <span class="kpi-val mono">
                            {{ selectedPlayer.hardestRank ? `#${selectedPlayer.hardestRank}` : '—' }}
                        </span>
                    </div>
                </div>

                <div v-if="selectedPlayer.verified.length > 0" class="inspector-section">
                    <h3>Verified ({{ selectedPlayer.verified.length }})</h3>
                    <div class="score-rows">
                        <div v-for="item in selectedPlayer.verified" :key="`v-${item.path}`" class="score-row">
                            <span class="mono sr-rank">#{{ item.rank }}</span>
                            <router-link :to="`/demon/${item.slug}`" class="sr-level">{{ item.level }}</router-link>
                            <span class="mono sr-pts">+{{ localize(item.score) }}</span>
                            <ProofBadge :proof="item.proof" @preview-image="previewSrc = $event" />
                        </div>
                    </div>
                </div>

                <div v-if="selectedPlayer.completed.length > 0" class="inspector-section">
                    <h3>Completed ({{ selectedPlayer.completed.length }})</h3>
                    <div class="score-rows">
                        <div v-for="item in selectedPlayer.completed" :key="`c-${item.path}`" class="score-row">
                            <span class="mono sr-rank">#{{ item.rank }}</span>
                            <router-link :to="`/demon/${item.slug}`" class="sr-level">{{ item.level }}</router-link>
                            <span class="mono sr-pts">+{{ localize(item.score) }}</span>
                            <ProofBadge :proof="item.proof" @preview-image="previewSrc = $event" />
                        </div>
                    </div>
                </div>

                <div v-if="selectedPlayer.progressed.length > 0" class="inspector-section">
                    <h3>Progressed ({{ selectedPlayer.progressed.length }})</h3>
                    <div class="score-rows">
                        <div v-for="item in selectedPlayer.progressed" :key="`p-${item.path}`" class="score-row">
                            <span class="mono sr-rank">#{{ item.rank }}</span>
                            <router-link :to="`/demon/${item.slug}`" class="sr-level">
                                {{ item.percent }}% {{ item.level }}
                            </router-link>
                            <span class="mono sr-pts">+{{ localize(item.score) }}</span>
                            <ProofBadge :proof="item.proof" @preview-image="previewSrc = $event" />
                        </div>
                    </div>
                </div>
            </aside>
        </div>

        <ImagePreviewModal :src="previewSrc" @close="previewSrc = ''" />
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { ArrowRight, Calculator, Search, Users } from 'lucide-vue-next';
import { store } from '../lib/store.js';
import { localize } from '../lib/score.js';
import ProofBadge from '../components/ProofBadge.vue';
import ImagePreviewModal from '../components/ImagePreviewModal.vue';

const searchQuery = ref('');
const sortBy = ref('total-desc');
const selectedUsername = ref('');
const previewSrc = ref('');

const podiumPlayers = computed(() => store.data.leaderboard.slice(0, 3));

const filteredPlayers = computed(() => {
    const q = searchQuery.value.trim().toLowerCase();
    const list = store.data.leaderboard.filter((p) =>
        q ? p.user.toLowerCase().includes(q) : true,
    );

    const sorted = [...list];
    switch (sortBy.value) {
        case 'clears-desc':
            sorted.sort((a, b) => b.totalClears - a.totalClears || b.total - a.total);
            break;
        case 'verified-desc':
            sorted.sort((a, b) => b.verified.length - a.verified.length || b.total - a.total);
            break;
        case 'hardest-asc':
            sorted.sort(
                (a, b) =>
                    (a.hardestRank ?? 9999) - (b.hardestRank ?? 9999) ||
                    b.total - a.total,
            );
            break;
        case 'name-asc':
            sorted.sort((a, b) => a.user.localeCompare(b.user));
            break;
        default:
            sorted.sort((a, b) => a.rank - b.rank);
    }

    return sorted;
});

watch(
    filteredPlayers,
    (list) => {
        if (list.length > 0 && !list.some((p) => p.user === selectedUsername.value)) {
            selectedUsername.value = list[0].user;
        }
    },
    { immediate: true },
);

const selectedPlayer = computed(
    () =>
        filteredPlayers.value.find((p) => p.user === selectedUsername.value) ||
        filteredPlayers.value[0] ||
        null,
);
</script>

<style scoped>
.leaderboard-page {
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

.podium-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.85rem;
}

.podium-card {
    padding: 1.15rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    transition: border-color 150ms ease, transform 150ms ease;
}

.podium-card:hover {
    transform: translateY(-2px);
    border-color: var(--accent-border);
}

.podium-1 {
    border-color: rgba(251, 191, 36, 0.35);
    background: linear-gradient(155deg, rgba(251, 191, 36, 0.09), var(--bg-surface) 60%);
}

.podium-2 {
    border-color: rgba(203, 213, 225, 0.25);
}

.podium-3 {
    border-color: rgba(245, 158, 11, 0.25);
}

.podium-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.podium-badge {
    font-weight: 700;
    font-size: 0.9rem;
}

.podium-1 .podium-badge {
    color: var(--tier-amber);
}

.podium-2 .podium-badge {
    color: #cbd5e1;
}

.podium-3 .podium-badge {
    color: #f59e0b;
}

.podium-score {
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--accent);
}

.podium-name {
    font-family: var(--font-display);
    font-size: 1.35rem;
    font-weight: 700;
}

.podium-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    font-size: 0.78rem;
    color: var(--text-muted);
}

.toolbar {
    padding: 0.85rem 1rem;
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
}

.search-field {
    position: relative;
    flex: 1 1 260px;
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
}

.sort-select {
    width: auto;
    min-width: 220px;
}

.board-layout {
    display: grid;
    grid-template-columns: 0.9fr 1.25fr;
    gap: 1.25rem;
    align-items: start;
}

.board-list-panel {
    padding: 0.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.board-row {
    width: 100%;
    border: 1px solid transparent;
    background: transparent;
    border-radius: var(--radius-sm);
    padding: 0.75rem 0.85rem;
    display: flex;
    align-items: center;
    gap: 0.8rem;
    cursor: pointer;
    text-align: left;
    transition: background-color 130ms ease, border-color 130ms ease;
}

.board-row:hover {
    background: var(--bg-hover);
}

.board-row.is-selected {
    background: var(--accent-soft);
    border-color: var(--accent-border);
}

.row-rank {
    width: 38px;
    font-weight: 700;
    font-size: 0.9rem;
    flex-shrink: 0;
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

.row-user {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}

.row-name {
    font-weight: 700;
    font-size: 0.95rem;
}

.row-sub {
    font-size: 0.75rem;
    color: var(--text-muted);
}

.row-score {
    font-weight: 700;
    font-size: 0.88rem;
    color: var(--accent);
    flex-shrink: 0;
}

.inspector-panel {
    padding: 1.35rem;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    position: sticky;
    top: 84px;
}

.inspector-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
}

.inspector-badges {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
}

.inspector-rate {
    font-size: 0.75rem;
    color: var(--text-muted);
}

.inspector-name {
    font-size: 1.65rem;
    font-weight: 700;
}

.inspector-score {
    font-size: 0.95rem;
    font-weight: 700;
    color: var(--accent);
    margin-top: 0.25rem;
}

.inspector-kpis {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.65rem;
}

.kpi {
    padding: 0.7rem 0.75rem;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
}

.kpi-label {
    font-size: 0.7rem;
    color: var(--text-muted);
}

.kpi-val {
    font-size: 1.05rem;
    font-weight: 700;
}

.inspector-section h3 {
    font-size: 0.95rem;
    font-weight: 700;
    margin-bottom: 0.6rem;
    color: var(--text-secondary);
}

.score-rows {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.score-row {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.5rem 0.65rem;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
}

.sr-rank {
    width: 36px;
    font-size: 0.78rem;
    color: var(--text-muted);
    flex-shrink: 0;
}

.sr-level {
    flex: 1;
    min-width: 0;
    font-size: 0.875rem;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.sr-level:hover {
    color: var(--accent);
    text-decoration: underline;
}

.sr-pts {
    font-size: 0.78rem;
    color: var(--accent);
    font-weight: 600;
    flex-shrink: 0;
}

@media (max-width: 960px) {
    .board-layout {
        grid-template-columns: 1fr;
    }

    .inspector-panel {
        position: static;
    }
}

@media (max-width: 720px) {
    .podium-grid {
        grid-template-columns: 1fr;
    }

    .sort-select {
        width: 100%;
    }

    .inspector-kpis {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .score-row {
        flex-wrap: wrap;
    }
}
</style>
