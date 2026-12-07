import { createRouter, createWebHistory } from 'vue-router';

import HomeView from '../views/HomeView.vue';
import ListView from '../views/ListView.vue';
import DemonDetailView from '../views/DemonDetailView.vue';
import LeaderboardView from '../views/LeaderboardView.vue';
import PlayerView from '../views/PlayerView.vue';
import RouletteView from '../views/RouletteView.vue';
import SubmitView from '../views/SubmitView.vue';
import NotFoundView from '../views/NotFoundView.vue';

const routes = [
    {
        path: '/',
        name: 'home',
        component: HomeView,
        meta: { title: 'Nimrod Demonlist · NDL' },
    },
    {
        path: '/list',
        name: 'list',
        component: ListView,
        meta: { title: 'Demonlist · NDL' },
    },
    {
        path: '/demon/:slug',
        name: 'demon',
        component: DemonDetailView,
        meta: { title: 'Demon Details · NDL' },
    },
    {
        path: '/leaderboard',
        name: 'leaderboard',
        component: LeaderboardView,
        meta: { title: 'Leaderboard · NDL' },
    },
    {
        path: '/player/:username',
        name: 'player',
        component: PlayerView,
        meta: { title: 'Player Profile · NDL' },
    },
    {
        path: '/roulette',
        name: 'roulette',
        component: RouletteView,
        meta: { title: 'Demon Roulette · NDL' },
    },
    {
        path: '/submit',
        name: 'submit',
        component: SubmitView,
        meta: { title: 'Submit & Rules · NDL' },
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: NotFoundView,
        meta: { title: 'Page Not Found · NDL' },
    },
];

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition) return savedPosition;
        return { top: 0 };
    },
});

// Preserve backward compatibility with legacy hash routes (#/, #/leaderboard, #/roulette)
router.beforeEach((to) => {
    if (to.path === '/' && typeof window !== 'undefined' && window.location.hash.startsWith('#/')) {
        const hashTarget = window.location.hash.slice(1);
        if (hashTarget && hashTarget !== '/') {
            return { path: hashTarget, replace: true };
        }
    }
    return true;
});

router.afterEach((to) => {
    if (to.meta?.title) {
        document.title = to.meta.title;
    }
});

export default router;
