<template>
    <div class="container roulette-page">
        <div class="page-head">
            <div>
                <div class="section-eyebrow">Endurance Challenge</div>
                <h1 class="page-title">Demon Roulette</h1>
                <p class="page-sub">
                    Inspired by the Extreme Demon Roulette by
                    <a href="https://matcool.github.io/extreme-demon-roulette/" target="_blank" rel="noopener noreferrer" class="ext-link">
                        matcool
                    </a>. Progress saves automatically in your browser.
                </p>
            </div>
        </div>

        <div class="roulette-grid">
            <!-- Control Sidebar -->
            <aside class="panel sidebar-panel">
                <div class="sidebar-block">
                    <h2 class="block-title">Level Pool</h2>
                    <label class="pool-option">
                        <input type="checkbox" v-model="useMainList" :disabled="isActive" />
                        <span>Main List (#1–75)</span>
                        <span class="mono pool-count">{{ mainPoolCount }}</span>
                    </label>
                    <label class="pool-option">
                        <input type="checkbox" v-model="useExtendedList" :disabled="isActive" />
                        <span>Extended List (#76–150)</span>
                        <span class="mono pool-count">{{ extendedPoolCount }}</span>
                    </label>
                    <p v-if="!useMainList && !useExtendedList" class="warn-text">
                        Select at least one pool to start.
                    </p>
                </div>

                <button
                    type="button"
                    class="btn btn-primary full-btn"
                    :disabled="(!useMainList && !useExtendedList) || store.loading"
                    @click="onStart"
                >
                    <Play v-if="levels.length === 0" :size="15" />
                    <RotateCcw v-else :size="15" />
                    <span>{{ levels.length === 0 ? 'Start Roulette' : 'Restart Roulette' }}</span>
                </button>

                <div class="divider"></div>

                <div class="sidebar-block">
                    <h2 class="block-title">Manual Save / Load</h2>
                    <p class="save-note">
                        Import or export your roulette state as JSON (compatible with original NDL / TSL exports).
                    </p>
                    <div class="save-actions">
                        <button type="button" class="btn btn-secondary btn-sm" @click="onImport">
                            <Upload :size="14" />
                            <span>Import</span>
                        </button>
                        <button type="button" class="btn btn-secondary btn-sm" :disabled="!isActive" @click="onExport">
                            <Download :size="14" />
                            <span>Export</span>
                        </button>
                    </div>
                </div>

                <input
                    ref="fileInputRef"
                    type="file"
                    accept=".json,application/json"
                    style="display: none"
                    @change="onImportUpload"
                />
            </aside>

            <!-- Main Roulette Area -->
            <section class="roulette-main">
                <!-- Empty / Pre-start State -->
                <div v-if="levels.length === 0" class="panel empty-roulette">
                    <div class="empty-icon">
                        <Shuffle :size="28" />
                    </div>
                    <h2>Ready to Roll</h2>
                    <p>
                        You will be dealt up to 100 random demons. Beat a higher percentage on each consecutive level—starting from 1% all the way to 100%—without giving up.
                    </p>
                    <button
                        type="button"
                        class="btn btn-primary"
                        :disabled="(!useMainList && !useExtendedList) || store.loading"
                        @click="onStart"
                    >
                        <Play :size="16" />
                        <span>Start Roulette Run</span>
                    </button>
                </div>

                <template v-else>
                    <!-- Run Status Bar -->
                    <div class="panel run-stats">
                        <div class="run-stat">
                            <span class="run-lbl">Current Target</span>
                            <span class="run-val mono accent">
                                {{ hasCompleted ? '100% Complete!' : `>= ${currentPercentage + 1}%` }}
                            </span>
                        </div>
                        <div class="run-stat">
                            <span class="run-lbl">Cleared</span>
                            <span class="run-val mono">{{ progression.length }} / {{ levels.length }}</span>
                        </div>
                        <div class="run-stat">
                            <span class="run-lbl">Highest %</span>
                            <span class="run-val mono">{{ currentPercentage }}%</span>
                        </div>
                    </div>

                    <!-- Results Panel -->
                    <div v-if="givenUp || hasCompleted" class="panel results-card">
                        <div class="results-top">
                            <div>
                                <div class="section-eyebrow">Run Finished</div>
                                <h2>{{ hasCompleted ? 'Roulette Completed!' : 'Run Ended' }}</h2>
                                <p>
                                    You cleared <strong>{{ progression.length }}</strong> demon{{ progression.length === 1 ? '' : 's' }} and reached
                                    <strong class="mono">{{ currentPercentage }}%</strong>.
                                </p>
                            </div>
                            <div class="results-actions">
                                <button
                                    v-if="currentPercentage < 99 && !hasCompleted && !showRemaining"
                                    type="button"
                                    class="btn btn-secondary btn-sm"
                                    @click="showRemaining = true"
                                >
                                    Show Remaining Levels
                                </button>
                                <button type="button" class="btn btn-primary btn-sm" @click="onStart">
                                    <RotateCcw :size="14" />
                                    <span>New Run</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Current Active Demon Card -->
                    <div v-if="!hasCompleted && currentLevel" class="panel active-card">
                        <div class="active-card-body">
                            <DemonThumbnail
                                :rank="currentLevel.rank"
                                :id="currentLevel.id"
                                :name="currentLevel.name"
                                :thumbnail-url="currentProof(currentLevel.video).thumbnailUrl"
                                :media-type="currentProof(currentLevel.video).type"
                                tier-tone="teal"
                                size="md"
                            />
                            <div class="active-info">
                                <div class="active-meta-row">
                                    <span class="mono active-rank">#{{ currentLevel.rank }}</span>
                                    <button
                                        type="button"
                                        class="id-btn mono"
                                        @click="copyId(currentLevel.id)"
                                    >
                                        ID {{ currentLevel.id }} <Copy :size="11" />
                                    </button>
                                </div>
                                <h2 class="active-title">{{ currentLevel.name }}</h2>
                                <div class="active-links">
                                    <a
                                        v-if="currentProof(currentLevel.video).externalUrl"
                                        :href="currentProof(currentLevel.video).externalUrl"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        class="mini-link"
                                    >
                                        Watch verification <ExternalLink :size="12" />
                                    </a>
                                    <router-link
                                        :to="`/demon/${encodeURIComponent(currentLevel.path || currentLevel.name)}`"
                                        class="mini-link"
                                    >
                                        Demon page
                                    </router-link>
                                </div>
                            </div>
                        </div>

                        <form v-if="!givenUp" class="active-form" @submit.prevent="onDone">
                            <input
                                v-model.number="percentage"
                                type="number"
                                class="input pct-input mono"
                                :placeholder="placeholder"
                                :min="currentPercentage + 1"
                                max="100"
                                aria-label="Achieved percentage"
                            />
                            <button type="submit" class="btn btn-primary">
                                <Check :size="15" />
                                <span>Done</span>
                            </button>
                            <button type="button" class="btn btn-danger" @click="onGiveUp">
                                <Flag :size="15" />
                                <span>Give Up</span>
                            </button>
                        </form>
                    </div>

                    <!-- Completed History -->
                    <div v-if="progression.length > 0" class="history-stack">
                        <h3 class="stack-heading">Completed ({{ progression.length }})</h3>
                        <div
                            v-for="(lvl, idx) in completedLevels"
                            :key="`done-${idx}-${lvl.id}`"
                            class="panel history-card"
                        >
                            <DemonThumbnail
                                :rank="lvl.rank"
                                :id="lvl.id"
                                :name="lvl.name"
                                :thumbnail-url="currentProof(lvl.video).thumbnailUrl"
                                :media-type="currentProof(lvl.video).type"
                                tier-tone="teal"
                                size="sm"
                            />
                            <div class="history-info">
                                <span class="mono history-rank">#{{ lvl.rank }}</span>
                                <span class="history-name">{{ lvl.name }}</span>
                            </div>
                            <span class="mono history-pct is-pass">{{ progression[idx] }}%</span>
                        </div>
                    </div>

                    <!-- Remaining Levels (after Give Up) -->
                    <div v-if="givenUp && showRemaining && remainingLevels.length > 0" class="history-stack">
                        <h3 class="stack-heading">Remaining Levels</h3>
                        <div
                            v-for="(lvl, idx) in remainingLevels"
                            :key="`rem-${idx}-${lvl.id}`"
                            class="panel history-card"
                        >
                            <DemonThumbnail
                                :rank="lvl.rank"
                                :id="lvl.id"
                                :name="lvl.name"
                                :thumbnail-url="currentProof(lvl.video).thumbnailUrl"
                                :media-type="currentProof(lvl.video).type"
                                tier-tone="slate"
                                size="sm"
                            />
                            <div class="history-info">
                                <span class="mono history-rank">#{{ lvl.rank }}</span>
                                <span class="history-name">{{ lvl.name }}</span>
                            </div>
                            <span class="mono history-pct is-miss">{{ currentPercentage + 2 + idx }}%</span>
                        </div>
                    </div>
                </template>
            </section>
        </div>
    </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import {
    Check,
    Copy,
    Download,
    ExternalLink,
    Flag,
    Play,
    RotateCcw,
    Shuffle,
    Upload,
} from 'lucide-vue-next';
import { store } from '../lib/store.js';
import { parseProofUrl, shuffle } from '../lib/media.js';
import DemonThumbnail from '../components/DemonThumbnail.vue';

const levels = ref([]);
const progression = ref([]);
const percentage = ref(undefined);
const givenUp = ref(false);
const showRemaining = ref(false);
const useMainList = ref(true);
const useExtendedList = ref(true);
const fileInputRef = ref(null);

onMounted(() => {
    try {
        const saved = JSON.parse(localStorage.getItem('roulette') || 'null');
        if (saved && Array.isArray(saved.levels) && Array.isArray(saved.progression)) {
            levels.value = saved.levels;
            progression.value = saved.progression;
        }
    } catch {
        // Ignore invalid local storage
    }
});

const mainPoolCount = computed(() =>
    store.data.levels.filter((l) => l.rank <= 75).length,
);

const extendedPoolCount = computed(() =>
    store.data.levels.filter((l) => l.rank > 75 && l.rank <= 150).length,
);

const currentLevel = computed(() => levels.value[progression.value.length] || null);
const currentPercentage = computed(
    () => progression.value[progression.value.length - 1] || 0,
);
const placeholder = computed(() => `At least ${currentPercentage.value + 1}%`);

const hasCompleted = computed(() => {
    if (levels.value.length === 0) return false;
    return (
        currentPercentage.value >= 100 ||
        progression.value.length === levels.value.length
    );
});

const isActive = computed(
    () => progression.value.length > 0 && !givenUp.value && !hasCompleted.value,
);

const completedLevels = computed(() =>
    levels.value.slice(0, progression.value.length),
);

const remainingLevels = computed(() =>
    levels.value.slice(
        progression.value.length + 1,
        levels.value.length - currentPercentage.value + progression.value.length,
    ),
);

function currentProof(url) {
    return parseProofUrl(url);
}

function save() {
    try {
        localStorage.setItem(
            'roulette',
            JSON.stringify({
                levels: levels.value,
                progression: progression.value,
            }),
        );
    } catch {
        // Ignore storage error
    }
}

async function onStart() {
    if (isActive.value) {
        store.notify('Give up before starting a new roulette.', 'error');
        return;
    }

    if (!useMainList.value && !useExtendedList.value) {
        return;
    }

    await store.init();

    if (store.data.levels.length === 0) {
        store.notify('List could not be loaded yet.', 'error');
        return;
    }

    const mapped = store.data.levels.map((lvl) => ({
        rank: lvl.rank,
        id: lvl.id,
        name: lvl.name,
        path: lvl.path,
        video: lvl.verification,
    }));

    const pool = [];
    if (useMainList.value) pool.push(...mapped.slice(0, 75));
    if (useExtendedList.value) pool.push(...mapped.slice(75, 150));

    if (pool.length === 0) {
        store.notify('Selected pools currently have 0 levels.', 'error');
        return;
    }

    levels.value = shuffle(pool).slice(0, 100);
    progression.value = [];
    percentage.value = undefined;
    givenUp.value = false;
    showRemaining.value = false;
    save();
}

function onDone() {
    if (percentage.value === undefined || percentage.value === null || percentage.value === '') {
        return;
    }
    const val = Number(percentage.value);
    if (!Number.isFinite(val) || val <= currentPercentage.value || val > 100) {
        store.notify('Invalid percentage.', 'error');
        return;
    }

    progression.value.push(val);
    percentage.value = undefined;
    save();
}

function onGiveUp() {
    givenUp.value = true;
    localStorage.removeItem('roulette');
}

function onImport() {
    if (
        isActive.value &&
        !window.confirm('This will overwrite the currently running roulette. Continue?')
    ) {
        return;
    }

    const input = fileInputRef.value;
    if (!input) return;
    if (typeof input.showPicker === 'function') {
        try {
            input.showPicker();
            return;
        } catch {
            // Fallback to click()
        }
    }
    input.click();
}

async function onImportUpload(e) {
    const input = e.target;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];

    try {
        const roulette = JSON.parse(await file.text());
        if (!Array.isArray(roulette.levels) || !Array.isArray(roulette.progression)) {
            store.notify('Invalid roulette file.', 'error');
            return;
        }

        levels.value = roulette.levels;
        progression.value = roulette.progression;
        givenUp.value = false;
        showRemaining.value = false;
        percentage.value = undefined;
        save();
        store.notify('Roulette save imported.', 'success');
    } catch {
        store.notify('Invalid JSON file.', 'error');
    } finally {
        input.value = '';
    }
}

function onExport() {
    const file = new Blob(
        [
            JSON.stringify({
                levels: levels.value,
                progression: progression.value,
            }),
        ],
        { type: 'application/json' },
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = 'tsl_roulette.json';
    a.click();
    URL.revokeObjectURL(a.href);
}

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
.roulette-page {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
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

.ext-link {
    color: var(--accent);
    text-decoration: underline;
}

.roulette-grid {
    display: grid;
    grid-template-columns: 310px 1fr;
    gap: 1.25rem;
    align-items: start;
}

.sidebar-panel {
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    position: sticky;
    top: 84px;
}

.sidebar-block {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
}

.block-title {
    font-size: 0.95rem;
    font-weight: 700;
}

.pool-option {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.55rem 0.7rem;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    font-size: 0.875rem;
    cursor: pointer;
}

.pool-option input {
    accent-color: var(--accent);
    width: 16px;
    height: 16px;
    cursor: pointer;
}

.pool-count {
    margin-left: auto;
    font-size: 0.75rem;
    color: var(--text-muted);
}

.warn-text {
    font-size: 0.78rem;
    color: var(--danger);
}

.full-btn {
    width: 100%;
}

.divider {
    height: 1px;
    background: var(--border-subtle);
}

.save-note {
    font-size: 0.8rem;
    color: var(--text-secondary);
}

.save-actions {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5rem;
}

.roulette-main {
    display: flex;
    flex-direction: column;
    gap: 1rem;
}

.empty-roulette {
    padding: 3rem 1.5rem;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.85rem;
}

.empty-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background: var(--accent-soft);
    border: 1px solid var(--accent-border);
    color: var(--accent);
    display: grid;
    place-items: center;
}

.empty-roulette p {
    max-width: 48ch;
    color: var(--text-secondary);
    font-size: 0.92rem;
}

.run-stats {
    padding: 0.9rem 1.15rem;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
}

.run-stat {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
}

.run-lbl {
    font-size: 0.72rem;
    color: var(--text-muted);
}

.run-val {
    font-size: 1.1rem;
    font-weight: 700;
}

.run-val.accent {
    color: var(--accent);
}

.results-card {
    padding: 1.25rem;
    border-color: var(--accent-border);
    background: linear-gradient(155deg, var(--accent-soft), var(--bg-surface) 60%);
}

.results-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
}

.results-top p {
    margin-top: 0.35rem;
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.results-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}

.active-card {
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    border-color: var(--border-strong);
}

.active-card-body {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
}

.active-info {
    flex: 1;
    min-width: 200px;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
}

.active-meta-row {
    display: flex;
    align-items: center;
    gap: 0.55rem;
}

.active-rank {
    font-weight: 700;
    color: var(--accent);
}

.id-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.72rem;
    padding: 0.16rem 0.5rem;
    border-radius: 5px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-default);
    color: var(--text-secondary);
    cursor: pointer;
}

.id-btn:hover {
    border-color: var(--accent-border);
    color: var(--accent);
}

.active-title {
    font-size: 1.45rem;
    font-weight: 700;
}

.active-links {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
}

.mini-link {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.8rem;
    color: var(--accent);
    font-weight: 600;
}

.mini-link:hover {
    text-decoration: underline;
}

.active-form {
    display: flex;
    gap: 0.65rem;
    flex-wrap: wrap;
}

.pct-input {
    flex: 1 1 180px;
}

.history-stack {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
}

.stack-heading {
    font-size: 1rem;
    font-weight: 700;
    color: var(--text-secondary);
    margin-top: 0.35rem;
}

.history-card {
    padding: 0.65rem 0.9rem;
    display: flex;
    align-items: center;
    gap: 0.85rem;
}

.history-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}

.history-rank {
    font-size: 0.75rem;
    color: var(--text-muted);
}

.history-name {
    font-weight: 700;
    font-size: 0.95rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.history-pct {
    font-size: 0.95rem;
    font-weight: 700;
}

.is-pass {
    color: var(--success);
}

.is-miss {
    color: var(--danger);
}

@media (max-width: 900px) {
    .roulette-grid {
        grid-template-columns: 1fr;
    }

    .sidebar-panel {
        position: static;
    }
}

@media (max-width: 560px) {
    .run-stats {
        grid-template-columns: 1fr;
    }
}
</style>
