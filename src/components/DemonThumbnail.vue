<template>
    <div class="demon-thumb" :class="[`tone-${tierTone}`, `size-${size}`]">
        <img
            v-if="hasImage"
            :src="thumbnailUrl"
            :alt="`${name} verification thumbnail`"
            loading="lazy"
            @error="imgFailed = true"
        />
        <div v-else class="thumb-fallback">
            <div class="thumb-grid" aria-hidden="true"></div>
            <div class="thumb-top">
                <span class="thumb-rank mono">#{{ rank }}</span>
                <span v-if="mediaType === 'medal'" class="thumb-media-tag">Medal</span>
            </div>
            <div class="thumb-bottom">
                <span class="thumb-id mono">ID {{ id }}</span>
            </div>
        </div>
        <div v-if="hasImage" class="thumb-overlay">
            <span class="thumb-play">
                <Play :size="13" fill="currentColor" />
            </span>
        </div>
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { Play } from 'lucide-vue-next';

const props = defineProps({
    rank: { type: Number, required: true },
    id: { type: [Number, String], default: '' },
    name: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    mediaType: { type: String, default: 'none' },
    tierTone: { type: String, default: 'teal' },
    size: { type: String, default: 'md' },
});

const imgFailed = ref(false);

watch(
    () => props.thumbnailUrl,
    () => {
        imgFailed.value = false;
    },
);

const hasImage = computed(() => Boolean(props.thumbnailUrl) && !imgFailed.value);
</script>

<style scoped>
.demon-thumb {
    position: relative;
    aspect-ratio: 16 / 9;
    border-radius: var(--radius-sm);
    overflow: hidden;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    flex-shrink: 0;
}

.demon-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.thumb-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(0, 0, 0, 0.45), transparent 55%);
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
    padding: 0.4rem;
    opacity: 0.85;
}

.thumb-play {
    width: 24px;
    height: 24px;
    border-radius: 999px;
    background: rgba(8, 10, 15, 0.78);
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.22);
    display: grid;
    place-items: center;
}

.thumb-fallback {
    position: relative;
    width: 100%;
    height: 100%;
    padding: 0.45rem 0.55rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: linear-gradient(145deg, var(--bg-elevated), var(--bg-surface));
}

.tone-amber .thumb-fallback {
    background: linear-gradient(145deg, rgba(251, 191, 36, 0.16), var(--bg-elevated) 65%);
}

.tone-rose .thumb-fallback {
    background: linear-gradient(145deg, rgba(251, 113, 133, 0.15), var(--bg-elevated) 65%);
}

.tone-orange .thumb-fallback {
    background: linear-gradient(145deg, rgba(251, 146, 60, 0.14), var(--bg-elevated) 65%);
}

.tone-teal .thumb-fallback {
    background: linear-gradient(145deg, rgba(0, 210, 198, 0.14), var(--bg-elevated) 65%);
}

.tone-indigo .thumb-fallback {
    background: linear-gradient(145deg, rgba(129, 140, 248, 0.15), var(--bg-elevated) 65%);
}

.thumb-grid {
    position: absolute;
    inset: 0;
    background-image:
        linear-gradient(to right, var(--border-subtle) 1px, transparent 1px),
        linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px);
    background-size: 14px 14px;
    opacity: 0.5;
}

.thumb-top,
.thumb-bottom {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.35rem;
}

.thumb-rank {
    font-size: 0.72rem;
    font-weight: 700;
    color: var(--text-primary);
}

.thumb-media-tag {
    font-size: 0.62rem;
    font-weight: 600;
    padding: 0.1rem 0.35rem;
    border-radius: 4px;
    background: var(--accent-soft);
    color: var(--accent);
    border: 1px solid var(--accent-border);
}

.thumb-id {
    font-size: 0.64rem;
    color: var(--text-muted);
}

.size-sm {
    width: 88px;
}

.size-md {
    width: 120px;
}

.size-lg {
    width: 100%;
}
</style>
