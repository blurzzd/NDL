<template>
    <footer class="footer">
        <div class="container footer-inner">
            <div class="footer-brand">
                <div class="footer-brand-row">
                    <img src="/list_icon.png" alt="NDL" width="22" height="22" class="footer-icon" />
                    <span class="footer-name">Nimrod Demonlist</span>
                    <span class="footer-pill mono">v1.0.0</span>
                </div>
                <p class="footer-desc">
                    Official competitive ranking archive for the Nimrod GDPS. Preserving all verified runs, player points, and submission rules.
                </p>
                <p class="footer-credit">
                    Original website layout by
                    <a href="https://tsl.pages.dev/" target="_blank" rel="noopener noreferrer">TheShittyList</a>
                    ·
                    <a href="https://github.com/Nimrod-Demonlist-Official/NDL" target="_blank" rel="noopener noreferrer">
                        Source Repository
                    </a>
                </p>
            </div>

            <div class="footer-columns">
                <div class="footer-col">
                    <div class="footer-col-title">Navigation</div>
                    <router-link to="/">Home</router-link>
                    <router-link to="/list">Demonlist</router-link>
                    <router-link to="/leaderboard">Leaderboard</router-link>
                    <router-link to="/roulette">Roulette</router-link>
                    <router-link to="/submit">Submit & Rules</router-link>
                </div>

                <div class="footer-col">
                    <div class="footer-col-title">Live Snapshot</div>
                    <span class="mono">{{ store.data.stats.totalDemons }} Ranked Demons</span>
                    <span class="mono">{{ store.data.stats.totalPlayers }} Ranked Players</span>
                    <span class="mono">{{ store.data.stats.totalRecords }} Recorded Clears</span>
                    <span class="mono">{{ store.data.editors.length }} List Staff</span>
                </div>
            </div>
        </div>
    </footer>
</template>

<script setup>
import { store } from '../lib/store.js';
</script>

<style scoped>
.footer {
    border-top: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    padding-block: 2.25rem;
    margin-top: auto;
}

.footer-inner {
    display: flex;
    justify-content: space-between;
    gap: 2.5rem;
    flex-wrap: wrap;
}

.footer-brand {
    max-width: 440px;
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
}

.footer-brand-row {
    display: flex;
    align-items: center;
    gap: 0.55rem;
}

.footer-icon {
    border-radius: 6px;
    border: 1px solid var(--border-default);
}

.footer-name {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1rem;
}

.footer-pill {
    font-size: 0.7rem;
    padding: 0.12rem 0.45rem;
    border-radius: 999px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-default);
    color: var(--text-muted);
}

.footer-desc {
    font-size: 0.85rem;
    color: var(--text-secondary);
}

.footer-credit {
    font-size: 0.8rem;
    color: var(--text-muted);
}

.footer-credit a {
    color: var(--accent);
    font-weight: 500;
}

.footer-credit a:hover {
    text-decoration: underline;
}

.footer-columns {
    display: flex;
    gap: 3rem;
    flex-wrap: wrap;
}

.footer-col {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    font-size: 0.825rem;
    color: var(--text-secondary);
}

.footer-col-title {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    margin-bottom: 0.2rem;
}

.footer-col a:hover {
    color: var(--text-primary);
}
</style>
