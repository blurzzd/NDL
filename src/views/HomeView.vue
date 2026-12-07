<template>
    <div class="container home-page">
        <!-- Hero Section -->
        <section class="hero">
            <div class="hero-content">
                <div class="hero-badge">
                    <span class="pulse-dot"></span>
                    <span class="mono">GDPS OFFICIAL RANKING</span>
                </div>
                <h1 class="hero-title">
                    Nimrod Demonlist
                </h1>
                <p class="hero-subtitle">
                    The competitive difficulty index and player leaderboard for the Nimrod Geometry Dash Private Server. Track top verifications, points standings, and test your run consistency in Demon Roulette.
                </p>
                <div class="hero-actions">
                    <router-link to="/list" class="btn btn-primary">
                        <ListOrdered :size="16" />
                        <span>Browse Demonlist</span>
                    </router-link>
                    <router-link to="/leaderboard" class="btn btn-secondary">
                        <Trophy :size="16" />
                        <span>Leaderboard</span>
                    </router-link>
                    <router-link to="/roulette" class="btn btn-ghost">
                        <Shuffle :size="16" />
                        <span>Play Roulette</span>
                    </router-link>
                </div>
            </div>

            <!-- #1 Demon Spotlight -->
            <div v-if="store.loading" class="panel spotlight-card">
                <div class="skeleton-line" style="height: 22px; width: 120px; margin-bottom: 1rem;"></div>
                <div class="skeleton-line" style="height: 150px; width: 100%; margin-bottom: 1rem;"></div>
                <div class="skeleton-line" style="height: 28px; width: 70%;"></div>
            </div>
            <router-link
                v-else-if="topDemon"
                :to="`/demon/${topDemon.slug}`"
                class="panel spotlight-card"
            >
                <div class="spotlight-top">
                    <span class="tier-pill tier-amber">
                        <Crown :size="12" />
                        <span>Reigning #1 Demon</span>
                    </span>
                    <span class="mono spotlight-pts">{{ localize(topDemon.points) }} pts</span>
                </div>

                <DemonThumbnail
                    :rank="topDemon.rank"
                    :id="topDemon.id"
                    :name="topDemon.name"
                    :thumbnail-url="topDemon.verificationMedia.thumbnailUrl"
                    :media-type="topDemon.verificationMedia.type"
                    :tier-tone="topDemon.tier.tone"
                    size="lg"
                />

                <div class="spotlight-body">
                    <div class="spotlight-title-row">
                        <h2 class="spotlight-name">{{ topDemon.name }}</h2>
                        <span class="mono spotlight-id">ID {{ topDemon.id }}</span>
                    </div>
                    <p class="spotlight-meta">
                        Created by <strong>{{ topDemon.creatorsList.join(', ') }}</strong> · Verified by
                        <strong>{{ topDemon.verifier }}</strong>
                    </p>
                    <div class="spotlight-footer">
                        <span>{{ topDemon.records.length }} recorded clear{{ topDemon.records.length === 1 ? '' : 's' }}</span>
                        <span class="spotlight-cta">
                            Inspect demon <ArrowRight :size="14" />
                        </span>
                    </div>
                </div>
            </router-link>
        </section>

        <!-- Key Stats Strip -->
        <section class="stats-grid" aria-label="Leaderboard Statistics">
            <div class="panel stat-card">
                <div class="stat-icon">
                    <Flame :size="18" />
                </div>
                <div>
                    <div class="stat-label">Ranked Demons</div>
                    <div class="stat-value mono">{{ store.data.stats.totalDemons }}</div>
                </div>
            </div>
            <div class="panel stat-card">
                <div class="stat-icon">
                    <Users :size="18" />
                </div>
                <div>
                    <div class="stat-label">Ranked Players</div>
                    <div class="stat-value mono">{{ store.data.stats.totalPlayers }}</div>
                </div>
            </div>
            <div class="panel stat-card">
                <div class="stat-icon">
                    <CheckCircle2 :size="18" />
                </div>
                <div>
                    <div class="stat-label">Verified Records</div>
                    <div class="stat-value mono">{{ store.data.stats.totalRecords }}</div>
                </div>
            </div>
            <router-link
                v-if="topPlayer"
                :to="`/player/${encodeURIComponent(topPlayer.user)}`"
                class="panel stat-card stat-card-link"
            >
                <div class="stat-icon stat-icon-gold">
                    <Award :size="18" />
                </div>
                <div class="min-w-0">
                    <div class="stat-label">#1 Overall Player</div>
                    <div class="stat-value truncate">
                        {{ topPlayer.user }}
                        <span class="stat-sub mono">{{ localize(topPlayer.total) }}</span>
                    </div>
                </div>
            </router-link>
        </section>

        <!-- Featured Top Demons -->
        <section class="home-section">
            <div class="section-header">
                <div>
                    <div class="section-eyebrow">Top Rankings</div>
                    <h2 class="section-title">Featured Top Demons</h2>
                </div>
                <router-link to="/list" class="btn btn-secondary btn-sm">
                    <span>Full Demonlist ({{ store.data.stats.totalDemons }})</span>
                    <ArrowRight :size="14" />
                </router-link>
            </div>

            <div v-if="store.loading" class="featured-grid">
                <div v-for="n in 4" :key="n" class="panel featured-card">
                    <div class="skeleton-line" style="height: 112px; width: 100%; margin-bottom: 0.75rem;"></div>
                    <div class="skeleton-line" style="height: 20px; width: 70%;"></div>
                </div>
            </div>

            <div v-else class="featured-grid">
                <router-link
                    v-for="demon in featuredDemons"
                    :key="demon.path"
                    :to="`/demon/${demon.slug}`"
                    class="panel featured-card"
                >
                    <DemonThumbnail
                        :rank="demon.rank"
                        :id="demon.id"
                        :name="demon.name"
                        :thumbnail-url="demon.verificationMedia.thumbnailUrl"
                        :media-type="demon.verificationMedia.type"
                        :tier-tone="demon.tier.tone"
                        size="lg"
                    />
                    <div class="featured-body">
                        <div class="featured-top">
                            <span class="mono rank-tag" :class="`rank-${demon.rank}`">#{{ demon.rank }}</span>
                            <span class="tier-pill" :class="`tier-${demon.tier.tone}`">{{ demon.tier.shortLabel }}</span>
                        </div>
                        <h3 class="featured-name">{{ demon.name }}</h3>
                        <p class="featured-creator">by {{ demon.creatorsList.join(', ') }}</p>
                        <div class="featured-meta">
                            <span class="mono">{{ localize(demon.points) }} pts</span>
                            <span>{{ demon.records.length }} record{{ demon.records.length === 1 ? '' : 's' }}</span>
                        </div>
                    </div>
                </router-link>
            </div>
        </section>

        <!-- Two-Column Insights: Top Players & List Activity -->
        <section class="insights-grid">
            <!-- Top Players Table -->
            <div class="panel insight-panel">
                <div class="insight-head">
                    <div>
                        <div class="section-eyebrow">Standings</div>
                        <h2 class="insight-title">Top Players</h2>
                    </div>
                    <router-link to="/leaderboard" class="link-subtle">
                        View all <ArrowRight :size="14" />
                    </router-link>
                </div>

                <div class="mini-board">
                    <router-link
                        v-for="player in topPlayers"
                        :key="player.user"
                        :to="`/player/${encodeURIComponent(player.user)}`"
                        class="mini-board-row"
                    >
                        <span class="mini-rank mono" :class="`rank-${player.rank}`">#{{ player.rank }}</span>
                        <span class="mini-user">
                            <span class="mini-name">{{ player.user }}</span>
                            <span class="mini-sub">
                                {{ player.verified.length }} verified · {{ player.completed.length }} completed
                                <template v-if="player.hardestLevel"> · Hardest: {{ player.hardestLevel }}</template>
                            </span>
                        </span>
                        <span class="mini-score mono">{{ localize(player.total) }}</span>
                    </router-link>
                </div>
            </div>

            <!-- Activity, Most Completed & Quick Submission -->
            <div class="insight-stack">
                <div class="panel insight-panel">
                    <div class="insight-head">
                        <div>
                            <div class="section-eyebrow">List Pulse</div>
                            <h2 class="insight-title">Most Cleared Demons</h2>
                        </div>
                        <router-link to="/list" class="link-subtle">
                            Filter list <ArrowRight :size="14" />
                        </router-link>
                    </div>
                    <div class="pulse-list">
                        <router-link
                            v-for="demon in popularDemons"
                            :key="demon.path"
                            :to="`/demon/${demon.slug}`"
                            class="pulse-row"
                        >
                            <span class="mono pulse-rank">#{{ demon.rank }}</span>
                            <span class="pulse-name">{{ demon.name }}</span>
                            <span class="pulse-count mono">{{ demon.records.length }} clears</span>
                        </router-link>
                    </div>
                </div>

                <div class="panel submit-callout">
                    <div class="submit-callout-body">
                        <div class="section-eyebrow">Record Submission</div>
                        <h3>Got a completion on Nimrod GDPS?</h3>
                        <p>
                            Top 1 requires YouTube video proof; all other list levels require photo proof and adherence to GDPS rules.
                        </p>
                    </div>
                    <div class="submit-callout-actions">
                        <router-link to="/submit" class="btn btn-primary btn-sm">
                            <Send :size="14" />
                            <span>Rules & Formatter</span>
                        </router-link>
                        <router-link to="/roulette" class="btn btn-secondary btn-sm">
                            <Shuffle :size="14" />
                            <span>Try Roulette</span>
                        </router-link>
                    </div>
                </div>
            </div>
        </section>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import {
    ArrowRight,
    Award,
    CheckCircle2,
    Crown,
    Flame,
    ListOrdered,
    Send,
    Shuffle,
    Trophy,
    Users,
} from 'lucide-vue-next';
import { store } from '../lib/store.js';
import { localize } from '../lib/score.js';
import DemonThumbnail from '../components/DemonThumbnail.vue';

const topDemon = computed(() => store.data.stats.topDemon);
const topPlayer = computed(() => store.data.stats.topPlayer);
const featuredDemons = computed(() => store.data.levels.slice(0, 4));
const topPlayers = computed(() => store.data.leaderboard.slice(0, 6));
const popularDemons = computed(() =>
    [...store.data.levels]
        .sort((a, b) => b.records.length - a.records.length || a.rank - b.rank)
        .slice(0, 5),
);
</script>

<style scoped>
.home-page {
    display: flex;
    flex-direction: column;
    gap: 2.5rem;
}

.hero {
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 2rem;
    align-items: center;
    padding-top: 0.75rem;
}

.hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.3rem 0.7rem;
    border-radius: 999px;
    background: var(--accent-soft);
    border: 1px solid var(--accent-border);
    color: var(--accent);
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    margin-bottom: 1rem;
}

.pulse-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--accent);
}

.hero-title {
    font-size: clamp(2.25rem, 4.5vw, 3.5rem);
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1.05;
    margin-bottom: 1rem;
}

.hero-subtitle {
    font-size: 1.05rem;
    color: var(--text-secondary);
    max-width: 56ch;
    margin-bottom: 1.6rem;
}

.hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
}

.spotlight-card {
    padding: 1.15rem;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    transition: border-color 160ms ease, transform 160ms ease;
}

.spotlight-card:hover {
    border-color: var(--accent-border);
    transform: translateY(-2px);
}

.spotlight-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
}

.spotlight-pts {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--accent);
}

.spotlight-body {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
}

.spotlight-title-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
}

.spotlight-name {
    font-size: 1.35rem;
    font-weight: 700;
}

.spotlight-id {
    font-size: 0.75rem;
    color: var(--text-muted);
    flex-shrink: 0;
}

.spotlight-meta {
    font-size: 0.85rem;
    color: var(--text-secondary);
}

.spotlight-meta strong {
    color: var(--text-primary);
    font-weight: 600;
}

.spotlight-footer {
    margin-top: 0.35rem;
    padding-top: 0.65rem;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.8rem;
    color: var(--text-muted);
}

.spotlight-cta {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    color: var(--accent);
    font-weight: 600;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1rem;
}

.stat-card {
    padding: 1.1rem 1.2rem;
    display: flex;
    align-items: center;
    gap: 0.95rem;
}

.stat-card-link {
    transition: border-color 150ms ease, transform 150ms ease;
}

.stat-card-link:hover {
    border-color: var(--accent-border);
    transform: translateY(-1px);
}

.stat-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: var(--accent-soft);
    color: var(--accent);
    border: 1px solid var(--accent-border);
    display: grid;
    place-items: center;
    flex-shrink: 0;
}

.stat-icon-gold {
    background: var(--tier-amber-soft);
    color: var(--tier-amber);
    border-color: rgba(251, 191, 36, 0.3);
}

.stat-label {
    font-size: 0.75rem;
    color: var(--text-muted);
    font-weight: 500;
}

.stat-value {
    font-family: var(--font-display);
    font-size: 1.35rem;
    font-weight: 700;
    color: var(--text-primary);
    display: flex;
    align-items: baseline;
    gap: 0.45rem;
}

.stat-sub {
    font-size: 0.75rem;
    color: var(--accent);
    font-weight: 600;
}

.min-w-0 {
    min-width: 0;
}

.truncate {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.featured-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1rem;
}

.featured-card {
    padding: 0.85rem;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    transition: border-color 150ms ease, transform 150ms ease;
}

.featured-card:hover {
    border-color: var(--border-strong);
    transform: translateY(-2px);
}

.featured-body {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    flex: 1;
}

.featured-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
}

.rank-tag {
    font-size: 0.875rem;
    font-weight: 700;
    color: var(--text-primary);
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

.featured-name {
    font-size: 1.02rem;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.featured-creator {
    font-size: 0.8rem;
    color: var(--text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.featured-meta {
    margin-top: auto;
    padding-top: 0.55rem;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    justify-content: space-between;
    font-size: 0.76rem;
    color: var(--text-muted);
}

.insights-grid {
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 1.25rem;
    align-items: start;
}

.insight-panel {
    padding: 1.25rem;
}

.insight-head {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1rem;
}

.insight-title {
    font-size: 1.2rem;
    font-weight: 700;
}

.link-subtle {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--accent);
}

.link-subtle:hover {
    text-decoration: underline;
}

.mini-board {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.mini-board-row {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.65rem 0.75rem;
    border-radius: var(--radius-sm);
    transition: background-color 140ms ease;
}

.mini-board-row:hover {
    background: var(--bg-hover);
}

.mini-rank {
    width: 34px;
    font-weight: 700;
    font-size: 0.85rem;
    flex-shrink: 0;
}

.mini-user {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}

.mini-name {
    font-weight: 600;
    font-size: 0.92rem;
}

.mini-sub {
    font-size: 0.75rem;
    color: var(--text-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mini-score {
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--accent);
    flex-shrink: 0;
}

.insight-stack {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.pulse-list {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.pulse-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.55rem 0.7rem;
    border-radius: var(--radius-sm);
    transition: background-color 140ms ease;
}

.pulse-row:hover {
    background: var(--bg-hover);
}

.pulse-rank {
    width: 34px;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--text-muted);
    flex-shrink: 0;
}

.pulse-name {
    flex: 1;
    min-width: 0;
    font-weight: 600;
    font-size: 0.875rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.pulse-count {
    font-size: 0.78rem;
    color: var(--accent);
    font-weight: 600;
}

.submit-callout {
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    background: linear-gradient(155deg, var(--accent-soft), var(--bg-surface) 58%);
    border-color: var(--accent-border);
}

.submit-callout-body h3 {
    font-size: 1.1rem;
    margin-bottom: 0.35rem;
}

.submit-callout-body p {
    font-size: 0.85rem;
    color: var(--text-secondary);
}

.submit-callout-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
}

@media (max-width: 1024px) {
    .hero {
        grid-template-columns: 1fr;
    }

    .stats-grid,
    .featured-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .insights-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 560px) {
    .stats-grid,
    .featured-grid {
        grid-template-columns: 1fr;
    }
}
</style>
