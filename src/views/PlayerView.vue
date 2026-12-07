<template>
    <div class="container player-page">
        <div class="topbar">
            <router-link to="/leaderboard" class="back-link">
                <ArrowLeft :size="15" />
                <span>Back to Leaderboard</span>
            </router-link>
        </div>

        <div v-if="store.loading" class="panel" style="padding: 2rem;">
            <div class="skeleton-line" style="height: 40px; width: 35%; margin-bottom: 1rem;"></div>
            <div class="skeleton-line" style="height: 120px; width: 100%;"></div>
        </div>

        <div v-else-if="!profile" class="panel empty-state">
            <UserX :size="32" />
            <h2>Player not found</h2>
            <p>We could not find a player or creator named "{{ route.params.username }}".</p>
            <router-link to="/leaderboard" class="btn btn-primary btn-sm">View Leaderboard</router-link>
        </div>

        <template v-else>
            <!-- Profile Header -->
            <section class="panel profile-hero">
                <div class="profile-top">
                    <div class="avatar" aria-hidden="true">{{ initials }}</div>
                    <div class="profile-identity">
                        <div class="profile-badges">
                            <span v-if="profile.isRanked" class="tier-pill tier-teal mono">
                                Rank #{{ profile.rank }} Overall
                            </span>
                            <span v-else class="tier-pill tier-slate">Creator</span>
                            <span v-if="profile.hardestRank" class="tier-pill tier-amber">
                                Hardest: #{{ profile.hardestRank }} {{ profile.hardestLevel }}
                            </span>
                        </div>
                        <h1 class="profile-name">{{ profile.user }}</h1>
                        <p class="profile-sub">
                            <template v-if="profile.isRanked">
                                <span class="mono">{{ localize(profile.total) }}</span> total list points ·
                                {{ profile.totalClears }} of {{ store.data.stats.totalDemons }} demons cleared
                            </template>
                            <template v-else>
                                Level creator on Nimrod Demonlist ({{ profile.created.length }} level{{ profile.created.length === 1 ? '' : 's' }})
                            </template>
                        </p>
                    </div>
                </div>

                <!-- Progress Meter -->
                <div v-if="profile.isRanked" class="progress-wrap">
                    <div class="progress-label-row">
                        <span>Demonlist Completion</span>
                        <span class="mono">{{ profile.completionRate }}%</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" :style="{ width: `${Math.min(100, profile.completionRate)}%` }"></div>
                    </div>
                </div>

                <div class="stats-row">
                    <div class="stat-box">
                        <span class="stat-lbl">Total Points</span>
                        <span class="stat-num mono accent">{{ localize(profile.total) }}</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-lbl">Verified</span>
                        <span class="stat-num mono">{{ profile.verified.length }}</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-lbl">Completed</span>
                        <span class="stat-num mono">{{ profile.completed.length }}</span>
                    </div>
                    <div class="stat-box">
                        <span class="stat-lbl">Created Levels</span>
                        <span class="stat-num mono">{{ profile.created.length }}</span>
                    </div>
                </div>
            </section>

            <!-- Category Tabs -->
            <div class="tabs-bar" role="tablist" aria-label="Player profile sections">
                <button
                    v-for="tab in tabs"
                    :key="tab.key"
                    type="button"
                    role="tab"
                    :aria-selected="activeTab === tab.key"
                    class="tab-btn"
                    :class="{ 'is-active': activeTab === tab.key }"
                    @click="activeTab = tab.key"
                >
                    <span>{{ tab.label }}</span>
                    <span class="mono tab-count">{{ tab.count }}</span>
                </button>
            </div>

            <!-- Verified Section -->
            <section
                v-if="(activeTab === 'all' || activeTab === 'verified') && profile.verified.length > 0"
                class="panel records-section"
            >
                <div class="section-top">
                    <h2>Verified Demons ({{ profile.verified.length }})</h2>
                </div>
                <div class="entry-list">
                    <div v-for="item in profile.verified" :key="`v-${item.path}`" class="entry-row">
                        <span class="mono entry-rank">#{{ item.rank }}</span>
                        <router-link :to="`/demon/${item.slug}`" class="entry-title">{{ item.level }}</router-link>
                        <span class="mono entry-pts">+{{ localize(item.score) }}</span>
                        <ProofBadge :proof="item.proof" @preview-image="previewSrc = $event" />
                    </div>
                </div>
            </section>

            <!-- Completed Section -->
            <section
                v-if="(activeTab === 'all' || activeTab === 'completed') && profile.completed.length > 0"
                class="panel records-section"
            >
                <div class="section-top">
                    <h2>Completed Demons ({{ profile.completed.length }})</h2>
                </div>
                <div class="entry-list">
                    <div v-for="item in profile.completed" :key="`c-${item.path}`" class="entry-row">
                        <span class="mono entry-rank">#{{ item.rank }}</span>
                        <router-link :to="`/demon/${item.slug}`" class="entry-title">{{ item.level }}</router-link>
                        <span class="mono entry-pts">+{{ localize(item.score) }}</span>
                        <ProofBadge :proof="item.proof" @preview-image="previewSrc = $event" />
                    </div>
                </div>
            </section>

            <!-- Progressed Section -->
            <section
                v-if="(activeTab === 'all' || activeTab === 'progressed') && profile.progressed.length > 0"
                class="panel records-section"
            >
                <div class="section-top">
                    <h2>Progressed Runs ({{ profile.progressed.length }})</h2>
                </div>
                <div class="entry-list">
                    <div v-for="item in profile.progressed" :key="`p-${item.path}`" class="entry-row">
                        <span class="mono entry-rank">#{{ item.rank }}</span>
                        <router-link :to="`/demon/${item.slug}`" class="entry-title">
                            {{ item.percent }}% {{ item.level }}
                        </router-link>
                        <span class="mono entry-pts">+{{ localize(item.score) }}</span>
                        <ProofBadge :proof="item.proof" @preview-image="previewSrc = $event" />
                    </div>
                </div>
            </section>

            <!-- Created Levels Section -->
            <section
                v-if="(activeTab === 'all' || activeTab === 'created') && profile.created.length > 0"
                class="panel records-section"
            >
                <div class="section-top">
                    <h2>Created / Published Levels ({{ profile.created.length }})</h2>
                </div>
                <div class="entry-list">
                    <router-link
                        v-for="lvl in profile.created"
                        :key="`cr-${lvl.path}`"
                        :to="`/demon/${lvl.slug}`"
                        class="entry-row entry-row-link"
                    >
                        <span class="mono entry-rank">#{{ lvl.rank }}</span>
                        <span class="entry-title">{{ lvl.name }}</span>
                        <span class="mono entry-id">ID {{ lvl.id }}</span>
                        <span class="mono entry-pts">{{ localize(lvl.points) }} pts</span>
                    </router-link>
                </div>
            </section>

            <div v-if="selectedTabEmpty" class="panel empty-state">
                <p>No entries in this category for {{ profile.user }}.</p>
            </div>
        </template>

        <ImagePreviewModal :src="previewSrc" @close="previewSrc = ''" />
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowLeft, UserX } from 'lucide-vue-next';
import { store } from '../lib/store.js';
import { buildPlayerProfile } from '../lib/content.js';
import { localize } from '../lib/score.js';
import ProofBadge from '../components/ProofBadge.vue';
import ImagePreviewModal from '../components/ImagePreviewModal.vue';

const route = useRoute();
const activeTab = ref('all');
const previewSrc = ref('');

watch(
    () => route.params.username,
    () => {
        activeTab.value = 'all';
    },
);

const profile = computed(() =>
    buildPlayerProfile(store.data, route.params.username),
);

watch(
    profile,
    (p) => {
        if (p) {
            document.title = `${p.user} · Player Profile · NDL`;
        }
    },
    { immediate: true },
);

const initials = computed(() => {
    if (!profile.value?.user) return '?';
    return profile.value.user.slice(0, 2).toUpperCase();
});

const tabs = computed(() => {
    if (!profile.value) return [];
    return [
        {
            key: 'all',
            label: 'All Activity',
            count:
                profile.value.verified.length +
                profile.value.completed.length +
                profile.value.progressed.length +
                profile.value.created.length,
        },
        { key: 'verified', label: 'Verified', count: profile.value.verified.length },
        { key: 'completed', label: 'Completed', count: profile.value.completed.length },
        { key: 'progressed', label: 'Progressed', count: profile.value.progressed.length },
        { key: 'created', label: 'Created', count: profile.value.created.length },
    ];
});

const selectedTabEmpty = computed(() => {
    if (!profile.value) return false;
    if (activeTab.value === 'verified') return profile.value.verified.length === 0;
    if (activeTab.value === 'completed') return profile.value.completed.length === 0;
    if (activeTab.value === 'progressed') return profile.value.progressed.length === 0;
    if (activeTab.value === 'created') return profile.value.created.length === 0;
    return false;
});
</script>

<style scoped>
.player-page {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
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

.profile-hero {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.35rem;
}

.profile-top {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    flex-wrap: wrap;
}

.avatar {
    width: 68px;
    height: 68px;
    border-radius: 16px;
    background: linear-gradient(145deg, var(--accent-soft), var(--bg-elevated));
    border: 1px solid var(--accent-border);
    display: grid;
    place-items: center;
    font-family: var(--font-display);
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--accent);
    flex-shrink: 0;
}

.profile-identity {
    flex: 1;
    min-width: 220px;
}

.profile-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-bottom: 0.5rem;
}

.profile-name {
    font-size: clamp(1.75rem, 3vw, 2.5rem);
    font-weight: 700;
}

.profile-sub {
    color: var(--text-secondary);
    font-size: 0.9rem;
    margin-top: 0.25rem;
}

.progress-wrap {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
}

.progress-label-row {
    display: flex;
    justify-content: space-between;
    font-size: 0.8rem;
    color: var(--text-secondary);
}

.progress-track {
    width: 100%;
    height: 8px;
    border-radius: 999px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    overflow: hidden;
}

.progress-fill {
    height: 100%;
    background: var(--accent);
    border-radius: 999px;
    transition: width 300ms ease;
}

.stats-row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.75rem;
}

.stat-box {
    padding: 0.85rem 1rem;
    border-radius: var(--radius-md);
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
}

.stat-lbl {
    font-size: 0.72rem;
    color: var(--text-muted);
}

.stat-num {
    font-size: 1.2rem;
    font-weight: 700;
}

.stat-num.accent {
    color: var(--accent);
}

.tabs-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
}

.tab-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.45rem 0.8rem;
    border-radius: 999px;
    border: 1px solid var(--border-default);
    background: var(--bg-surface);
    color: var(--text-secondary);
    font-size: 0.82rem;
    font-weight: 500;
    cursor: pointer;
}

.tab-btn:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
}

.tab-btn.is-active {
    background: var(--accent-soft);
    border-color: var(--accent-border);
    color: var(--accent);
    font-weight: 600;
}

.tab-count {
    font-size: 0.72rem;
    opacity: 0.85;
}

.records-section {
    padding: 1.25rem;
}

.section-top h2 {
    font-size: 1.15rem;
    font-weight: 700;
    margin-bottom: 0.85rem;
}

.entry-list {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
}

.entry-row {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.65rem 0.8rem;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
}

.entry-row-link:hover {
    border-color: var(--accent-border);
}

.entry-rank {
    width: 42px;
    font-weight: 700;
    color: var(--text-muted);
    font-size: 0.85rem;
    flex-shrink: 0;
}

.entry-title {
    flex: 1;
    min-width: 0;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.entry-title:hover {
    color: var(--accent);
    text-decoration: underline;
}

.entry-id {
    font-size: 0.78rem;
    color: var(--text-muted);
}

.entry-pts {
    font-size: 0.84rem;
    font-weight: 700;
    color: var(--accent);
    flex-shrink: 0;
}

@media (max-width: 720px) {
    .stats-row {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .entry-row {
        flex-wrap: wrap;
    }
}
</style>
