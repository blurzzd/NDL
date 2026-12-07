<template>
    <div class="app-shell">
        <div class="app-backdrop" aria-hidden="true"></div>
        <AppNavbar />

        <div v-if="store.data.errors.length > 0 && !store.loading" class="container error-banner-wrap">
            <div class="error-banner" role="alert">
                <AlertTriangle :size="16" />
                <div>
                    <strong>Data Notice:</strong>
                    {{ store.data.errors.join(' · ') }}
                </div>
            </div>
        </div>

        <main class="app-main">
            <router-view v-slot="{ Component }">
                <transition name="fade" mode="out-in">
                    <component :is="Component" />
                </transition>
            </router-view>
        </main>

        <AppFooter />
        <CommandSearchModal />
        <AppToast />
    </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { AlertTriangle } from 'lucide-vue-next';
import { store } from './lib/store.js';

import AppNavbar from './components/AppNavbar.vue';
import AppFooter from './components/AppFooter.vue';
import CommandSearchModal from './components/CommandSearchModal.vue';
import AppToast from './components/AppToast.vue';

onMounted(() => {
    store.init();
});
</script>

<style scoped>
.error-banner-wrap {
    margin-top: 1rem;
}

.error-banner {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.75rem 1rem;
    border-radius: var(--radius-md);
    background: var(--danger-soft);
    border: 1px solid rgba(239, 68, 68, 0.35);
    color: var(--danger);
    font-size: 0.85rem;
}
</style>
