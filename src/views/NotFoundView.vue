<template>
    <div class="container">
        <div class="panel empty-state" style="margin-block: 2rem;">
            <Compass :size="36" />
            <h1>Page Not Found</h1>
            <p>The route you opened does not exist on Nimrod Demonlist.</p>
            <div style="display: flex; gap: 0.6rem; margin-top: 0.5rem;">
                <router-link to="/" class="btn btn-primary btn-sm">Go Home</router-link>
                <router-link to="/list" class="btn btn-secondary btn-sm">Browse Demonlist</router-link>
            </div>
        </div>
    </div>
</template>

<script setup>
import { Compass } from 'lucide-vue-next';
</script>
