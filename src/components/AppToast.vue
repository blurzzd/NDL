<template>
    <transition name="fade">
        <div v-if="store.toast" class="global-toast" :class="`tone-${store.toast.tone}`" role="status">
            <CheckCircle2 v-if="store.toast.tone === 'success'" :size="16" />
            <AlertTriangle v-else-if="store.toast.tone === 'error'" :size="16" />
            <Info v-else :size="16" />
            <span>{{ store.toast.message }}</span>
        </div>
    </transition>
</template>

<script setup>
import { AlertTriangle, CheckCircle2, Info } from 'lucide-vue-next';
import { store } from '../lib/store.js';
</script>

<style scoped>
.global-toast {
    position: fixed;
    right: 1.25rem;
    bottom: 1.25rem;
    z-index: 80;
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.7rem 1rem;
    border-radius: var(--radius-md);
    background: var(--bg-elevated);
    border: 1px solid var(--border-strong);
    color: var(--text-primary);
    box-shadow: var(--shadow-lg);
    font-size: 0.85rem;
    font-weight: 500;
}

.global-toast.tone-success {
    border-color: rgba(34, 197, 94, 0.45);
}

.global-toast.tone-error {
    border-color: rgba(239, 68, 68, 0.45);
    color: var(--danger);
}
</style>
