import { getDifficultyTier, round, score } from './score.js';
import { parseProofUrl } from './media.js';

const DATA_DIR = '/data';

export async function fetchList() {
    let list;
    try {
        const listResult = await fetch(`${DATA_DIR}/_list.json`);
        if (!listResult.ok) {
            throw new Error(`HTTP ${listResult.status}`);
        }
        list = await listResult.json();
    } catch {
        console.error('Failed to load list.');
        return null;
    }

    return Promise.all(
        list.map(async (path, rank) => {
            try {
                const levelResult = await fetch(
                    `${DATA_DIR}/${encodeURIComponent(path)}.json`,
                );
                if (!levelResult.ok) {
                    throw new Error(`HTTP ${levelResult.status}`);
                }
                const level = await levelResult.json();
                const records = Array.isArray(level.records)
                    ? [...level.records].sort((a, b) => b.percent - a.percent)
                    : [];
                return [
                    {
                        ...level,
                        path,
                        records,
                    },
                    null,
                ];
            } catch {
                console.error(`Failed to load level #${rank + 1} ${path}.`);
                return [null, path];
            }
        }),
    );
}

export async function fetchEditors() {
    try {
        const editorsResult = await fetch(`${DATA_DIR}/_editors.json`);
        if (!editorsResult.ok) {
            throw new Error(`HTTP ${editorsResult.status}`);
        }
        const editors = await editorsResult.json();
        return Array.isArray(editors) ? editors : null;
    } catch {
        return null;
    }
}

export function computeLeaderboard(list, levelsMetaByPath = new Map()) {
    const scoreMap = {};
    const errs = [];

    if (!Array.isArray(list)) {
        return [[], ['_list.json']];
    }

    list.forEach(([level, err], idx) => {
        if (err || !level) {
            errs.push(err || `Rank #${idx + 1}`);
            return;
        }

        const rank = idx + 1;
        const slug = encodeURIComponent(level.path);
        const minPercent = Number(level.percentToQualify) || 100;

        // Verification
        const verifier =
            Object.keys(scoreMap).find(
                (u) => u.toLowerCase() === level.verifier.toLowerCase(),
            ) || level.verifier;
        scoreMap[verifier] ??= {
            verified: [],
            completed: [],
            progressed: [],
        };
        scoreMap[verifier].verified.push({
            rank,
            level: level.name,
            path: level.path,
            slug,
            id: level.id,
            score: score(rank, 100, minPercent),
            link: level.verification,
            proof: parseProofUrl(level.verification),
        });

        // Records
        (level.records || []).forEach((record) => {
            const user =
                Object.keys(scoreMap).find(
                    (u) => u.toLowerCase() === record.user.toLowerCase(),
                ) || record.user;
            scoreMap[user] ??= {
                verified: [],
                completed: [],
                progressed: [],
            };
            const { completed, progressed } = scoreMap[user];
            if (Number(record.percent) === 100) {
                completed.push({
                    rank,
                    level: level.name,
                    path: level.path,
                    slug,
                    id: level.id,
                    score: score(rank, 100, minPercent),
                    link: record.link,
                    hz: record.hz,
                    mobile: Boolean(record.mobile),
                    proof: parseProofUrl(record.link),
                });
                return;
            }

            progressed.push({
                rank,
                level: level.name,
                path: level.path,
                slug,
                id: level.id,
                percent: Number(record.percent),
                score: score(rank, Number(record.percent), minPercent),
                link: record.link,
                hz: record.hz,
                mobile: Boolean(record.mobile),
                proof: parseProofUrl(record.link),
            });
        });
    });

    const totalLoadedLevels = list.filter(([lvl]) => Boolean(lvl)).length || 1;

    const res = Object.entries(scoreMap).map(([user, scores]) => {
        const { verified, completed, progressed } = scores;
        const total = [verified, completed, progressed]
            .flat()
            .reduce((prev, cur) => prev + cur.score, 0);

        const clears = [...verified, ...completed].sort((a, b) => a.rank - b.rank);
        const hardest = clears[0] || null;
        const uniqueClearedPaths = new Set(clears.map((c) => c.path));

        const created = [];
        levelsMetaByPath.forEach((lvl) => {
            const authors = new Set(
                [lvl.author, ...(lvl.creators || [])]
                    .filter(Boolean)
                    .map((n) => n.toLowerCase()),
            );
            if (authors.has(user.toLowerCase())) {
                created.push(lvl);
            }
        });

        return {
            user,
            total: round(total),
            ...scores,
            totalClears: uniqueClearedPaths.size,
            completionRate: Math.round(
                (uniqueClearedPaths.size / totalLoadedLevels) * 1000,
            ) / 10,
            hardestRank: hardest ? hardest.rank : null,
            hardestLevel: hardest ? hardest.level : null,
            hardestSlug: hardest ? hardest.slug : null,
            createdCount: created.length,
        };
    });

    res.sort((a, b) => b.total - a.total);
    return [
        res.map((entry, idx) => ({
            ...entry,
            rank: idx + 1,
        })),
        errs,
    ];
}

export async function fetchLeaderboard() {
    const list = await fetchList();
    return computeLeaderboard(list);
}

export async function loadAllData() {
    const [rawList, rawEditors] = await Promise.all([
        fetchList(),
        fetchEditors(),
    ]);

    const errors = [];
    if (!rawList) {
        errors.push(
            'Failed to load list. Retry in a few minutes or notify list staff.',
        );
    } else {
        rawList.forEach(([_, err]) => {
            if (err) errors.push(`Failed to load level. (${err}.json)`);
        });
    }
    if (!rawEditors) {
        errors.push('Failed to load list editors.');
    }

    const levels = [];
    const levelsByPath = new Map();

    if (rawList) {
        rawList.forEach(([level, err], idx) => {
            if (err || !level) return;
            const rank = idx + 1;
            const percentToQualifyNum = Number(level.percentToQualify) || 100;
            const points = score(rank, 100, percentToQualifyNum);
            const tier = getDifficultyTier(rank);
            const slug = encodeURIComponent(level.path);
            const verificationMedia = parseProofUrl(level.verification);
            const showcaseMedia = level.showcase
                ? parseProofUrl(level.showcase)
                : { type: 'none' };

            const normalizedRecords = (level.records || []).map((rec) => ({
                ...rec,
                percent: Number(rec.percent),
                proof: parseProofUrl(rec.link),
                points: score(rank, Number(rec.percent), percentToQualifyNum),
            }));

            const enriched = {
                ...level,
                rank,
                slug,
                percentToQualifyNum,
                points,
                tier,
                passwordDisplay: level.password || 'Free to Copy',
                videoDisplay: level.video || 'Not Needed',
                verificationMedia,
                showcaseMedia,
                records: normalizedRecords,
                creatorsList:
                    Array.isArray(level.creators) && level.creators.length > 0
                        ? level.creators
                        : level.author
                          ? [level.author]
                          : [],
            };

            levels.push(enriched);
            levelsByPath.set(level.path, enriched);
        });
    }

    const [leaderboard, leaderboardErrors] = computeLeaderboard(
        rawList,
        levelsByPath,
    );

    const editors = (rawEditors || []).filter(
        (ed) => ed && typeof ed.name === 'string' && ed.name.trim().length > 0,
    );

    const totalRecords = levels.reduce((sum, l) => sum + l.records.length, 0);
    const levelsWithVideo = levels.filter(
        (l) => l.verificationMedia.type !== 'none',
    ).length;
    const mostCompleted = [...levels].sort(
        (a, b) => b.records.length - a.records.length,
    )[0] || null;

    return {
        rawList: rawList || [],
        levels,
        editors,
        leaderboard,
        leaderboardErrors,
        errors,
        stats: {
            totalDemons: levels.length,
            totalPlayers: leaderboard.length,
            totalRecords,
            levelsWithVideo,
            maxDemonPoints: levels[0]?.points || 0,
            topDemon: levels[0] || null,
            topPlayer: leaderboard[0] || null,
            mostCompleted,
        },
    };
}

export function findLevelBySlug(levels, slugParam) {
    if (!slugParam || !Array.isArray(levels)) return null;
    let decoded = slugParam;
    try {
        decoded = decodeURIComponent(slugParam);
    } catch {
        // Keep raw slugParam
    }
    const lower = decoded.toLowerCase();
    return (
        levels.find((l) => l.path === decoded) ||
        levels.find((l) => l.path.toLowerCase() === lower) ||
        levels.find((l) => l.slug === slugParam) ||
        levels.find((l) => String(l.id) === decoded) ||
        levels.find((l) => l.name.toLowerCase() === lower) ||
        null
    );
}

export function buildPlayerProfile(data, usernameParam) {
    if (!usernameParam) return null;
    let decoded = usernameParam;
    try {
        decoded = decodeURIComponent(usernameParam);
    } catch {
        // Keep raw
    }
    const lower = decoded.toLowerCase();

    const ranked = data.leaderboard.find(
        (p) => p.user.toLowerCase() === lower,
    );

    const created = data.levels.filter((lvl) => {
        const names = [lvl.author, ...lvl.creatorsList]
            .filter(Boolean)
            .map((n) => n.toLowerCase());
        return names.includes(lower);
    });

    if (!ranked && created.length === 0) {
        return null;
    }

    if (ranked) {
        return {
            ...ranked,
            isRanked: true,
            created,
        };
    }

    // Unranked creator profile (e.g. a creator who has not verified/completed a level)
    const displayName =
        created[0]?.creatorsList.find((c) => c.toLowerCase() === lower) ||
        created[0]?.author ||
        decoded;

    return {
        user: displayName,
        rank: null,
        total: 0,
        verified: [],
        completed: [],
        progressed: [],
        totalClears: 0,
        completionRate: 0,
        hardestRank: null,
        hardestLevel: null,
        hardestSlug: null,
        createdCount: created.length,
        isRanked: false,
        created,
    };
}
