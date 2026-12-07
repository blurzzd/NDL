<template>
    <transition name="fade">
        <div
            v-if="src"
            class="modal-backdrop"
            @click.self="$emit('close')"
            role="dialog"
            aria-modal="true"
            aria-label="Proof Preview"
        >
            <div class="preview-card panel-elevated">
                <div class="preview-head">
                    <span class="preview-title">Completion Proof</span>
                    <div class="preview-actions">
                        <a
                            :href="src"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="btn btn-secondary btn-sm"
                        >
                            <ExternalLink :size="14" />
                            <span>Open Link</span>
                        </a>
                        <button type="button" class="btn btn-ghost btn-sm" @click="$emit('close')">
                            <X :size="16" />
                        </button>
                    </div>
                </div>
                <div class="preview-body">
                    <img v-if="!loadFailed" :src="src" alt="Completion proof screenshot" @error="loadFailed = true" />
                    <div v-else class="preview-fallback">
                        <AlertCircle :size="28" />
                        <p>
                            This external image attachment could not be loaded inline (Discord CDN links can expire over time).
                        </p>
                        <a :href="src" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
                            Open Original URL
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { AlertCircle, ExternalLink, X } from 'lucide-vue-next';

const props = defineProps({
    src: { type: String, default: '' },
});

const emit = defineEmits(['close']);

const loadFailed = ref(false);

watch(
    () => props.src,
    () => {
        loadFailed.value = false;
    },
);

function handleKeydown(e) {
    if (e.key === 'Escape' && props.src) {
        emit('close');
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
    z-index: 65;
    background: rgba(4, 6, 10, 0.78);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
}

.preview-card {
    width: 100%;
    max-width: 780px;
    overflow: hidden;
    box-shadow: var(--shadow-lg);
}

.preview-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.85rem 1rem;
    border-bottom: 1px solid var(--border-subtle);
}

.preview-title {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 0.95rem;
}

.preview-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.preview-body {
    padding: 1rem;
    display: flex;
    justify-content: center;
    background: var(--bg-canvas);
    max-height: 75vh;
    overflow: auto;
}

.preview-body img {
    border-radius: var(--radius-sm);
    max-height: 68vh;
    object-fit: contain;
}

.preview-fallback {
    padding: 2.5rem 1rem;
    text-align: center;
    max-width: 420px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.85rem;
    color: var(--text-secondary);
    font-size: 0.875rem;
}
</style>
