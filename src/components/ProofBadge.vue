<template>
    <div class="proof-actions">
        <template v-if="proof.type === 'image'">
            <button
                type="button"
                class="proof-btn proof-image"
                @click="$emit('preview-image', proof.externalUrl)"
            >
                <ImageIcon :size="13" />
                <span>Photo</span>
            </button>
            <a
                :href="proof.externalUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="proof-icon-link"
                title="Open original image URL"
                aria-label="Open original image URL"
            >
                <ExternalLink :size="12" />
            </a>
        </template>
        <a
            v-else-if="proof.type === 'youtube'"
            :href="proof.externalUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="proof-btn proof-youtube"
        >
            <Play :size="13" />
            <span>YouTube</span>
        </a>
        <a
            v-else-if="proof.type === 'medal'"
            :href="proof.externalUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="proof-btn proof-medal"
        >
            <Video :size="13" />
            <span>Medal.tv</span>
        </a>
        <a
            v-else-if="proof.type === 'external'"
            :href="proof.externalUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="proof-btn proof-external"
        >
            <ExternalLink :size="13" />
            <span>Proof</span>
        </a>
        <span v-else class="proof-none">No link</span>
    </div>
</template>

<script setup>
import { ExternalLink, Image as ImageIcon, Play, Video } from 'lucide-vue-next';

defineProps({
    proof: {
        type: Object,
        required: true,
    },
});

defineEmits(['preview-image']);
</script>

<style scoped>
.proof-actions {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
}

.proof-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.3rem 0.6rem;
    border-radius: 6px;
    font-size: 0.75rem;
    font-weight: 600;
    border: 1px solid var(--border-default);
    background: var(--bg-elevated);
    color: var(--text-primary);
    cursor: pointer;
    transition: border-color 140ms ease, background-color 140ms ease;
    white-space: nowrap;
}

.proof-btn:hover {
    background: var(--bg-hover);
    border-color: var(--accent-border);
    color: var(--accent);
}

.proof-icon-link {
    width: 26px;
    height: 26px;
    border-radius: 6px;
    border: 1px solid var(--border-subtle);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--text-muted);
}

.proof-icon-link:hover {
    color: var(--text-primary);
    border-color: var(--border-default);
}

.proof-none {
    font-size: 0.75rem;
    color: var(--text-muted);
}
</style>
