<template>
    <div class="container submit-page">
        <div class="page-head">
            <div>
                <div class="section-eyebrow">Guidelines, Scoring & Staff</div>
                <h1 class="page-title">Submit Record & List Rules</h1>
                <p class="page-sub">
                    Review official NDL proof requirements, calculate completion points, generate valid record JSON for GitHub PRs, and view list editors.
                </p>
            </div>
        </div>

        <div class="submit-grid">
            <!-- Left Column: Requirements + Staff -->
            <div class="col-stack">
                <section class="panel card-pad">
                    <div class="section-eyebrow">Official Rules</div>
                    <h2 class="card-heading">Submission Requirements</h2>
                    <ul class="rules-list">
                        <li>
                            <Video :size="18" class="rule-icon" />
                            <div>
                                <strong>Top 1 Video Proof</strong>
                                <p>
                                    Only the current Top 1 level needs video proof (upload an unlisted or public video on YouTube).
                                </p>
                            </div>
                        </li>
                        <li>
                            <ImageIcon :size="18" class="rule-icon" />
                            <div>
                                <strong>Photo Proof Required</strong>
                                <p>Any levels on the demonlist require photo proof showing your completion.</p>
                            </div>
                        </li>
                        <li>
                            <ShieldCheck :size="18" class="rule-icon" />
                            <div>
                                <strong>GDPS Compliance</strong>
                                <p>Follow all Nimrod GDPS rules; illegitimate runs or tampered screenshots are rejected.</p>
                            </div>
                        </li>
                    </ul>
                </section>

                <!-- List Editors & Staff -->
                <section class="panel card-pad">
                    <div class="section-eyebrow">Maintainers</div>
                    <h2 class="card-heading">List Editors</h2>
                    <div v-if="store.loading" class="skeleton-line" style="height: 80px;"></div>
                    <div v-else-if="store.data.editors.length === 0" class="muted-note">
                        No editors listed.
                    </div>
                    <ul v-else class="editors-list">
                        <li v-for="(editor, idx) in store.data.editors" :key="`${editor.name}-${idx}`" class="editor-row">
                            <span class="role-icon">
                                <component :is="roleIcon(editor.role)" :size="16" />
                            </span>
                            <div class="editor-info">
                                <a
                                    v-if="editor.link"
                                    :href="editor.link"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="editor-name is-link"
                                >
                                    {{ editor.name }} <ExternalLink :size="12" />
                                </a>
                                <span v-else class="editor-name">{{ editor.name }}</span>
                                <span class="role-label mono">{{ editor.role }}</span>
                            </div>
                        </li>
                    </ul>
                </section>

                <!-- Interactive Score Calculator -->
                <section class="panel card-pad">
                    <div class="section-eyebrow">Scoring Engine</div>
                    <h2 class="card-heading">Points Calculator</h2>
                    <div class="calc-form">
                        <label class="field-label">
                            <span>Select Demon</span>
                            <select v-model="calcSlug" class="select">
                                <option v-for="lvl in store.data.levels" :key="lvl.path" :value="lvl.path">
                                    #{{ lvl.rank }} — {{ lvl.name }}
                                </option>
                            </select>
                        </label>
                        <label class="field-label">
                            <span>Completion Percentage ({{ calcLevel?.percentToQualifyNum || 100 }}% – 100%)</span>
                            <input v-model.number="calcPercent" type="number" min="1" max="100" class="input mono" />
                        </label>
                    </div>
                    <div class="calc-result">
                        <span>Estimated Points</span>
                        <strong class="mono accent">{{ localize(calculatedPoints) }} pts</strong>
                    </div>
                </section>
            </div>

            <!-- Right Column: Record Submission JSON Formatter -->
            <section class="panel card-pad formatter-panel">
                <div class="section-eyebrow">PR Helper</div>
                <h2 class="card-heading">Record Submission Formatter</h2>
                <p class="formatter-desc">
                    NDL stores records as JSON entries inside each demon's file under <code>/data/&lt;level&gt;.json</code>. Build a properly formatted record object here and submit it via a pull request or send it to a list editor.
                </p>

                <div class="form-grid">
                    <label class="field-label full-span">
                        <span>Demon</span>
                        <select v-model="form.levelPath" class="select">
                            <option v-for="lvl in store.data.levels" :key="lvl.path" :value="lvl.path">
                                #{{ lvl.rank }} {{ lvl.name }} (ID {{ lvl.id }})
                            </option>
                        </select>
                    </label>

                    <label class="field-label">
                        <span>Player Username</span>
                        <input v-model="form.user" type="text" class="input" placeholder="e.g. cheese" />
                    </label>

                    <label class="field-label">
                        <span>Completion %</span>
                        <input v-model.number="form.percent" type="number" min="1" max="100" class="input mono" />
                    </label>

                    <label class="field-label full-span">
                        <span>Proof URL (YouTube / Medal.tv / Screenshot Link)</span>
                        <input
                            v-model="form.link"
                            type="url"
                            class="input"
                            placeholder="https://youtu.be/... or https://cdn.discordapp.com/..."
                        />
                    </label>

                    <label class="field-label">
                        <span>Refresh Rate (Hz, optional)</span>
                        <input v-model.number="form.hz" type="number" min="30" max="1000" class="input mono" placeholder="e.g. 240" />
                    </label>

                    <label class="check-field">
                        <input v-model="form.mobile" type="checkbox" />
                        <span>Completed on Mobile</span>
                    </label>
                </div>

                <div v-if="formWarnings.length > 0" class="warning-box">
                    <AlertCircle :size="16" />
                    <div>
                        <p v-for="w in formWarnings" :key="w">{{ w }}</p>
                    </div>
                </div>

                <div class="code-box">
                    <div class="code-head">
                        <span class="mono">data/{{ form.levelPath || 'level' }}.json → records[]</span>
                        <div class="code-btns">
                            <button type="button" class="btn btn-secondary btn-sm" @click="copyJson">
                                <Copy :size="13" />
                                <span>Copy JSON</span>
                            </button>
                            <button type="button" class="btn btn-secondary btn-sm" @click="downloadJson">
                                <Download :size="13" />
                                <span>Download</span>
                            </button>
                        </div>
                    </div>
                    <pre class="mono">{{ formattedJson }}</pre>
                </div>

                <div class="pr-actions">
                    <a
                        :href="githubEditUrl"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-primary"
                    >
                        <span>Open Data File on GitHub</span>
                        <ExternalLink :size="15" />
                    </a>
                </div>
            </section>
        </div>
    </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import {
    AlertCircle,
    Code2,
    Copy,
    Crown,
    Download,
    ExternalLink,
    Image as ImageIcon,
    Lock,
    Settings,
    Shield,
    ShieldCheck,
    Video,
} from 'lucide-vue-next';
import { store } from '../lib/store.js';
import { localize, score } from '../lib/score.js';

const calcSlug = ref('');
const calcPercent = ref(100);

const form = reactive({
    levelPath: '',
    user: '',
    percent: 100,
    link: '',
    hz: undefined,
    mobile: false,
});

watch(
    () => store.data.levels,
    (lvls) => {
        if (lvls.length > 0) {
            if (!calcSlug.value) calcSlug.value = lvls[0].path;
            if (!form.levelPath) form.levelPath = lvls[0].path;
        }
    },
    { immediate: true },
);

const calcLevel = computed(
    () => store.data.levels.find((l) => l.path === calcSlug.value) || null,
);

const calculatedPoints = computed(() => {
    if (!calcLevel.value) return 0;
    return score(
        calcLevel.value.rank,
        Number(calcPercent.value) || 0,
        calcLevel.value.percentToQualifyNum,
    );
});

const selectedFormLevel = computed(
    () => store.data.levels.find((l) => l.path === form.levelPath) || null,
);

const formWarnings = computed(() => {
    const warnings = [];
    if (selectedFormLevel.value?.rank === 1 && !/youtu\.?be/i.test(form.link)) {
        warnings.push('Top 1 (#1) records require an unlisted or public YouTube video link.');
    }
    if (selectedFormLevel.value && form.percent < selectedFormLevel.value.percentToQualifyNum) {
        warnings.push(
            `Minimum qualification for #${selectedFormLevel.value.rank} is ${selectedFormLevel.value.percentToQualifyNum}%.`,
        );
    }
    return warnings;
});

const recordPayload = computed(() => {
    const entry = {
        user: form.user.trim() || 'PlayerName',
        link: form.link.trim(),
        percent: Number(form.percent) || 100,
    };
    if (form.mobile) entry.mobile = true;
    if (form.hz && Number(form.hz) > 0) entry.hz = Number(form.hz);
    return entry;
});

const formattedJson = computed(() => JSON.stringify(recordPayload.value, null, 4));

const githubEditUrl = computed(() => {
    const file = encodeURIComponent(`${form.levelPath || '_list'}.json`);
    return `https://github.com/Nimrod-Demonlist-Official/NDL/blob/main/data/${file}`;
});

function roleIcon(role) {
    switch (role) {
        case 'owner':
            return Crown;
        case 'admin':
            return Settings;
        case 'helper':
            return Shield;
        case 'dev':
            return Code2;
        case 'trial':
            return Lock;
        default:
            return Shield;
    }
}

async function copyJson() {
    try {
        await navigator.clipboard.writeText(formattedJson.value);
        store.notify('Copied record JSON snippet!', 'success');
    } catch {
        store.notify('Copy failed—select from preview manually.', 'error');
    }
}

function downloadJson() {
    const blob = new Blob([formattedJson.value], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(form.user || 'record').replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
}
</script>

<style scoped>
.submit-page {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.page-title {
    font-size: clamp(1.75rem, 3vw, 2.35rem);
    font-weight: 700;
}

.page-sub {
    color: var(--text-secondary);
    font-size: 0.92rem;
    margin-top: 0.35rem;
    max-width: 66ch;
}

.submit-grid {
    display: grid;
    grid-template-columns: 0.95fr 1.15fr;
    gap: 1.25rem;
    align-items: start;
}

.col-stack {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
}

.card-pad {
    padding: 1.35rem;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
}

.card-heading {
    font-size: 1.25rem;
    font-weight: 700;
}

.rules-list {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
}

.rules-list li {
    display: flex;
    gap: 0.75rem;
    align-items: flex-start;
    padding: 0.75rem;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
}

.rule-icon {
    color: var(--accent);
    flex-shrink: 0;
    margin-top: 2px;
}

.rules-list strong {
    display: block;
    font-size: 0.9rem;
    margin-bottom: 0.15rem;
}

.rules-list p {
    font-size: 0.82rem;
    color: var(--text-secondary);
}

.editors-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
}

.editor-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.6rem 0.75rem;
    border-radius: var(--radius-sm);
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
}

.role-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: var(--accent-soft);
    color: var(--accent);
    display: grid;
    place-items: center;
    flex-shrink: 0;
}

.editor-info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex: 1;
}

.editor-name {
    font-weight: 600;
    font-size: 0.92rem;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
}

.editor-name.is-link:hover {
    color: var(--accent);
    text-decoration: underline;
}

.role-label {
    font-size: 0.72rem;
    text-transform: uppercase;
    padding: 0.14rem 0.45rem;
    border-radius: 5px;
    background: var(--bg-surface);
    border: 1px solid var(--border-default);
    color: var(--text-muted);
}

.calc-form {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
}

.field-label {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-secondary);
}

.calc-result {
    padding: 0.85rem 1rem;
    border-radius: var(--radius-sm);
    background: var(--accent-soft);
    border: 1px solid var(--accent-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.88rem;
}

.calc-result .accent {
    color: var(--accent);
    font-size: 1.1rem;
}

.formatter-desc {
    font-size: 0.86rem;
    color: var(--text-secondary);
}

.formatter-desc code {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    padding: 0.1rem 0.35rem;
    border-radius: 4px;
    background: var(--bg-elevated);
}

.form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.85rem;
}

.full-span {
    grid-column: 1 / -1;
}

.check-field {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    font-size: 0.85rem;
    color: var(--text-primary);
    align-self: end;
    padding-bottom: 0.55rem;
    cursor: pointer;
}

.check-field input {
    accent-color: var(--accent);
    width: 16px;
    height: 16px;
}

.warning-box {
    display: flex;
    gap: 0.6rem;
    padding: 0.75rem 0.9rem;
    border-radius: var(--radius-sm);
    background: var(--tier-amber-soft);
    border: 1px solid rgba(251, 191, 36, 0.32);
    color: var(--tier-amber);
    font-size: 0.82rem;
}

.code-box {
    border-radius: var(--radius-md);
    overflow: hidden;
    border: 1px solid var(--border-default);
    background: var(--bg-canvas);
}

.code-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.6rem 0.85rem;
    background: var(--bg-elevated);
    border-bottom: 1px solid var(--border-subtle);
    font-size: 0.75rem;
    color: var(--text-muted);
    flex-wrap: wrap;
}

.code-btns {
    display: flex;
    gap: 0.4rem;
}

.code-box pre {
    margin: 0;
    padding: 1rem;
    font-size: 0.82rem;
    overflow-x: auto;
    color: var(--text-primary);
}

.pr-actions {
    display: flex;
    justify-content: flex-end;
}

@media (max-width: 960px) {
    .submit-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 560px) {
    .form-grid {
        grid-template-columns: 1fr;
    }
}
</style>
