<template>
    <transition name="fade">
        <div
            v-if="store.searchOpen"
            class="modal-backdrop"
            @click.self="store.closeSearch()"
            role="dialog"
            aria-modal="true"
            aria-label="Global Search"
        >
            <div class="search-dialog panel-elevated">
                <div class="search-header">
                    <Search :size="18" class="search-icon" />
                    <input
                        ref="inputRef"
                        v-model="query"
                        type="text"
                        class="search-input"
                        placeholder="Search demons by name, ID, creator, or players..."
                        @keydown.esc="store.closeSearch()"
                        @keydown.enter="openFirstMatch"
                    />
                    <button type="button" class="btn btn-ghost btn-sm" @click="store.closeSearch()">
                        Esc
                    </button>
                </div>

                <div class="search-body">
                    <template v-if="matchingDemons.length > 0">
                        <div class="search-group-title">Demons</div>
                        <router-link
                            v-for="demon in matchingDemons"
                            :key="demon.path"
                            :to="`/demon/${demon.slug}`"
                            class="search-item"
                            @click="store.closeSearch()"
                        >
                            <span class="search-rank mono">#{{ demon.rank }}</span>
                            <span class="search-main">
                                <span class="search-name">{{ demon.name }}</span>
                                <span class="search-sub">
                                    by {{ demon.creatorsList.join(', ') }} · Verified by {{ demon.verifier }}
                                </span>
                            </span>
                            <span class="search-meta mono">ID {{ demon.id }}</span>
                        </router-link>
                    </template>

                    <template v-if="matchingPlayers.length > 0">
                        <div class="search-group-title">Players</div>
                        <router-link
                            v-for="player in matchingPlayers"
                            :key="player.user"
                            :to="`/player/${encodeURIComponent(player.user)}`"
                            class="search-item"
                            @click="store.closeSearch()"
                        >
                            <span class="search-rank mono">#{{ player.rank }}</span>
                            <span class="search-main">
                                <span class="search-name">{{ player.user }}</span>
                                <span class="search-sub">
                                    {{ player.verified.length }} verified · {{ player.completed.length }} completed
                                </span>
                            </span>
                            <span class="search-meta mono">{{ localize(player.total) }} pts</span>
                        </router-link>
                    </template>

                    <div
                        v-if="matchingDemons.length === 0 && matchingPlayers.length === 0"
                        class="search-empty"
                    >
                        No demons or players matched "{{ query }}".
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Search } from 'lucide-vue-next';
import { store } from '../lib/store.js';
import { localize } from '../lib/score.js';

const router = useRouter();
const query = ref('');
const inputRef = ref(null);

watch(
    () => store.searchOpen,
    async (open) => {
        if (open) {
            query.value = '';
            await nextTick();
            inputRef.value?.focus();
        }
    },
);

const matchingDemons = computed(() => {
    const q = query.value.trim().toLowerCase();
    const all = store.data.levels;
    if (!q) return all.slice(0, 6);
    return all
        .filter(
            (l) =>
                l.name.toLowerCase().includes(q) ||
                String(l.id).includes(q) ||
                l.verifier.toLowerCase().includes(q) ||
                l.author.toLowerCase().includes(q) ||
                l.creatorsList.some((c) => c.toLowerCase().includes(q)),
        )
        .slice(0, 8);
});

const matchingPlayers = computed(() => {
    const q = query.value.trim().toLowerCase();
    const all = store.data.leaderboard;
    if (!q) return all.slice(0, 4);
    return all.filter((p) => p.user.toLowerCase().includes(q)).slice(0, 6);
});

function openFirstMatch() {
    if (matchingDemons.value.length > 0) {
        router.push(`/demon/${matchingDemons.value[0].slug}`);
        store.closeSearch();
        return;
    }
    if (matchingPlayers.value.length > 0) {
        router.push(`/player/${encodeURIComponent(matchingPlayers.value[0].user)}`);
        store.closeSearch();
    }
}

function handleKeydown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (store.searchOpen) {
            store.closeSearch();
        } else {
            store.openSearch();
        }
    }
}

onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 60;
    background: rgba(4, 6, 10, 0.72);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: 5rem 1rem 2rem;
}

.search-dialog {
    width: 100%;
    max-width: 620px;
    overflow: hidden;
    box-shadow: var(--shadow-lg);
}

.search-header {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.85rem 1rem;
    border-bottom: 1px solid var(--border-subtle);
}

.search-icon {
    color: var(--text-muted);
    flex-shrink: 0;
}

.search-input {
    flex: 1;
    border: none;
    background: transparent;
    outline: none;
    font-size: 0.95rem;
    color: var(--text-primary);
}

.search-body {
    max-height: 420px;
    overflow-y: auto;
    padding: 0.65rem;
}

.search-group-title {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    padding: 0.45rem 0.65rem 0.35rem;
}

.search-item {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.6rem 0.75rem;
    border-radius: var(--radius-sm);
    transition: background-color 120ms ease;
}

.search-item:hover {
    background: var(--bg-hover);
}

.search-rank {
    width: 36px;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--accent);
    flex-shrink: 0;
}

.search-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}

.search-name {
    font-weight: 600;
    font-size: 0.9rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.search-sub {
    font-size: 0.75rem;
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.search-meta {
    font-size: 0.75rem;
    color: var(--text-secondary);
    flex-shrink: 0;
}

.search-empty {
    padding: 2rem 1rem;
    text-align: center;
    color: var(--text-muted);
    font-size: 0.875rem;
}
</style>
