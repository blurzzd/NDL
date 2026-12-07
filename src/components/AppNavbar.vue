<template>
    <header class="navbar">
        <div class="container navbar-inner">
            <router-link to="/" class="brand" aria-label="Nimrod Demonlist Home">
                <span class="brand-mark">
                    <img src="/list_icon.png" alt="NDL" width="32" height="32" />
                </span>
                <span class="brand-text">
                    <span class="brand-title">Nimrod Demonlist</span>
                    <span class="brand-meta">
                        <span class="mono">NDL</span>
                        <span class="dot">·</span>
                        <span class="mono">v1.0.0</span>
                    </span>
                </span>
            </router-link>

            <nav class="nav-links" aria-label="Primary Navigation">
                <router-link to="/" class="nav-link" exact-active-class="is-active">
                    Home
                </router-link>
                <router-link to="/list" class="nav-link" active-class="is-active">
                    Demonlist
                </router-link>
                <router-link to="/leaderboard" class="nav-link" active-class="is-active">
                    Leaderboard
                </router-link>
                <router-link to="/roulette" class="nav-link" active-class="is-active">
                    Roulette
                </router-link>
            </nav>

            <div class="nav-actions">
                <button
                    type="button"
                    class="search-trigger"
                    @click="store.openSearch()"
                    aria-label="Search demons and players"
                >
                    <Search :size="15" />
                    <span class="search-label">Search...</span>
                    <kbd class="kbd mono">Ctrl K</kbd>
                </button>

                <button
                    type="button"
                    class="icon-btn"
                    @click="store.toggleDark()"
                    :title="store.dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
                    :aria-label="store.dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
                >
                    <Sun v-if="store.dark" :size="18" />
                    <Moon v-else :size="18" />
                </button>

                <router-link to="/submit" class="btn btn-primary btn-sm nav-cta">
                    <Send :size="14" />
                    <span>Submit Record</span>
                </router-link>

                <button
                    type="button"
                    class="icon-btn mobile-menu-btn"
                    @click="mobileOpen = !mobileOpen"
                    :aria-expanded="mobileOpen"
                    aria-label="Toggle navigation menu"
                >
                    <X v-if="mobileOpen" :size="20" />
                    <Menu v-else :size="20" />
                </button>
            </div>
        </div>

        <transition name="fade">
            <div v-if="mobileOpen" class="mobile-drawer">
                <div class="container mobile-drawer-inner">
                    <router-link to="/" class="mobile-link" exact-active-class="is-active" @click="mobileOpen = false">
                        Home
                    </router-link>
                    <router-link to="/list" class="mobile-link" active-class="is-active" @click="mobileOpen = false">
                        Demonlist
                    </router-link>
                    <router-link to="/leaderboard" class="mobile-link" active-class="is-active" @click="mobileOpen = false">
                        Leaderboard
                    </router-link>
                    <router-link to="/roulette" class="mobile-link" active-class="is-active" @click="mobileOpen = false">
                        Demon Roulette
                    </router-link>
                    <router-link to="/submit" class="btn btn-primary mobile-cta" @click="mobileOpen = false">
                        <Send :size="15" />
                        <span>Submit Record & Rules</span>
                    </router-link>
                </div>
            </div>
        </transition>
    </header>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Menu, Moon, Search, Send, Sun, X } from 'lucide-vue-next';
import { store } from '../lib/store.js';

const mobileOpen = ref(false);
const route = useRoute();

watch(
    () => route.fullPath,
    () => {
        mobileOpen.value = false;
    },
);
</script>

<style scoped>
.navbar {
    position: sticky;
    top: 0;
    z-index: 40;
    background: var(--bg-glass);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-bottom: 1px solid var(--border-subtle);
}

.navbar-inner {
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
}

.brand {
    display: inline-flex;
    align-items: center;
    gap: 0.7rem;
    min-width: 0;
    flex-shrink: 0;
}

.brand-mark {
    width: 34px;
    height: 34px;
    border-radius: 9px;
    overflow: hidden;
    border: 1px solid var(--border-default);
    background: var(--bg-elevated);
    display: grid;
    place-items: center;
    flex-shrink: 0;
}

.brand-mark img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.brand-text {
    display: flex;
    flex-direction: column;
    line-height: 1.1;
}

.brand-title {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1rem;
    color: var(--text-primary);
    letter-spacing: -0.02em;
    white-space: nowrap;
}

.brand-meta {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.68rem;
    color: var(--text-muted);
    margin-top: 2px;
}

.brand-meta .dot {
    opacity: 0.6;
}

.nav-links {
    display: flex;
    align-items: center;
    gap: 0.25rem;
}

.nav-link {
    padding: 0.45rem 0.8rem;
    border-radius: var(--radius-sm);
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--text-secondary);
    transition: color 150ms ease, background-color 150ms ease;
    white-space: nowrap;
}

.nav-link:hover {
    color: var(--text-primary);
    background: var(--bg-hover);
}

.nav-link.is-active {
    color: var(--accent);
    background: var(--accent-soft);
    font-weight: 600;
}

.nav-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.search-trigger {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    height: 36px;
    padding: 0 0.65rem;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 1px solid var(--border-default);
    color: var(--text-secondary);
    font-size: 0.8125rem;
    cursor: pointer;
    transition: border-color 150ms ease, color 150ms ease;
}

.search-trigger:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
}

.search-label {
    padding-right: 0.75rem;
}

.kbd {
    font-size: 0.68rem;
    padding: 0.12rem 0.35rem;
    border-radius: 5px;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    color: var(--text-muted);
}

.icon-btn {
    width: 36px;
    height: 36px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-subtle);
    background: var(--bg-elevated);
    color: var(--text-secondary);
    cursor: pointer;
    transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
}

.icon-btn:hover {
    color: var(--text-primary);
    background: var(--bg-hover);
    border-color: var(--border-default);
}

.mobile-menu-btn {
    display: none;
}

.mobile-drawer {
    border-top: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    padding-block: 0.85rem 1.15rem;
}

.mobile-drawer-inner {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.mobile-link {
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-sm);
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--text-secondary);
}

.mobile-link.is-active {
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 600;
}

.mobile-cta {
    margin-top: 0.5rem;
    width: 100%;
}

@media (max-width: 960px) {
    .search-label,
    .kbd {
        display: none;
    }
}

@media (max-width: 768px) {
    .nav-links,
    .nav-cta {
        display: none;
    }

    .mobile-menu-btn {
        display: inline-flex;
    }
}
</style>
