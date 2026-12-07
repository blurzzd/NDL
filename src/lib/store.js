import { reactive } from 'vue';
import { loadAllData } from './content.js';

function getInitialDark() {
    try {
        const stored = localStorage.getItem('dark');
        if (stored === null) return true; // Dark theme by default
        return JSON.parse(stored);
    } catch {
        return true;
    }
}

export const store = reactive({
    dark: getInitialDark(),
    loading: true,
    loaded: false,
    searchOpen: false,
    toast: null,
    data: {
        rawList: [],
        levels: [],
        editors: [],
        leaderboard: [],
        leaderboardErrors: [],
        errors: [],
        stats: {
            totalDemons: 0,
            totalPlayers: 0,
            totalRecords: 0,
            levelsWithVideo: 0,
            maxDemonPoints: 0,
            topDemon: null,
            topPlayer: null,
            mostCompleted: null,
        },
    },
    applyTheme() {
        const root = document.documentElement;
        if (this.dark) {
            root.classList.add('dark');
            root.classList.remove('light');
        } else {
            root.classList.remove('dark');
            root.classList.add('light');
        }
    },
    toggleDark() {
        this.dark = !this.dark;
        try {
            localStorage.setItem('dark', JSON.stringify(this.dark));
        } catch {
            // Ignore storage issues
        }
        this.applyTheme();
    },
    openSearch() {
        this.searchOpen = true;
    },
    closeSearch() {
        this.searchOpen = false;
    },
    notify(message, tone = 'info') {
        this.toast = { message, tone, id: Date.now() };
        setTimeout(() => {
            if (this.toast && Date.now() - this.toast.id >= 2600) {
                this.toast = null;
            }
        }, 2800);
    },
    async init(force = false) {
        if (this.loaded && !force) return;
        this.loading = true;
        try {
            this.data = await loadAllData();
            this.loaded = true;
        } finally {
            this.loading = false;
        }
    },
});

store.applyTheme();
