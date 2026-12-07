/**
 * Number of decimal digits to round to
 */
const scale = 3;

/**
 * Calculate the score awarded when having a certain percentage on a list level.
 * Preserved identically from the original NDL / TheShittyList scoring engine.
 * @param {number} rank Position on the list (1-indexed)
 * @param {number} percent Percentage of completion
 * @param {number|string} minPercent Minimum percentage required to qualify
 * @returns {number}
 */
export function score(rank, percent, minPercent) {
    if (rank > 150) {
        return 0;
    }
    if (rank > 75 && percent < 100) {
        return 0;
    }

    let computed =
        (-24.9975 * Math.pow(rank - 1, 0.4) + 200) *
        ((percent - (minPercent - 1)) / (100 - (minPercent - 1)));

    computed = Math.max(0, computed);

    if (percent != 100) {
        return round(computed - computed / 3);
    }

    return Math.max(round(computed), 0);
}

export function round(num) {
    if (!('' + num).includes('e')) {
        return +(Math.round(num + 'e+' + scale) + 'e-' + scale);
    } else {
        const arr = ('' + num).split('e');
        let sig = '';
        if (+arr[1] + scale > 0) {
            sig = '+';
        }
        return +(
            Math.round(+arr[0] + 'e' + sig + (+arr[1] + scale)) +
            'e-' +
            scale
        );
    }
}

export function localize(num) {
    const val = Number(num) || 0;
    return val.toLocaleString(undefined, { minimumFractionDigits: 3 });
}

/**
 * Derive competitive difficulty tier metadata from rank.
 * @param {number} rank
 */
export function getDifficultyTier(rank) {
    if (rank <= 3) {
        return {
            key: 'apex',
            label: 'Top 3 Apex',
            shortLabel: 'Apex',
            listSection: 'main',
            tone: 'amber',
        };
    }
    if (rank <= 10) {
        return {
            key: 'top10',
            label: 'Top 10 Elite',
            shortLabel: 'Top 10',
            listSection: 'main',
            tone: 'rose',
        };
    }
    if (rank <= 25) {
        return {
            key: 'high',
            label: 'High Main List',
            shortLabel: 'High Main',
            listSection: 'main',
            tone: 'orange',
        };
    }
    if (rank <= 75) {
        return {
            key: 'main',
            label: 'Main List',
            shortLabel: 'Main',
            listSection: 'main',
            tone: 'teal',
        };
    }
    if (rank <= 150) {
        return {
            key: 'extended',
            label: 'Extended List',
            shortLabel: 'Extended',
            listSection: 'extended',
            tone: 'indigo',
        };
    }
    return {
        key: 'legacy',
        label: 'Legacy List',
        shortLabel: 'Legacy',
        listSection: 'legacy',
        tone: 'slate',
    };
}
