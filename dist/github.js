import axios from "axios";
import { saveConfig } from "./store.js";
import { EVENT_FOOD_MAP } from "./animations.js";
// ─── RATE LIMIT MANAGER ────────────────────────────────────────────────────────
// GitHub allows 5000 req/hr authenticated, 60/hr unauthenticated
// We budget carefully: max 1 full fetch per 5 min (12 fetches/hr max)
const MIN_FETCH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes between fetches
const CACHE_TTL_MS = 5 * 60 * 1000; // cache valid for 5 min
export class GitHubClient {
    http;
    username;
    config;
    rateLimit = null;
    constructor(token, username, config) {
        this.username = username;
        this.config = config;
        this.http = axios.create({
            baseURL: "https://api.github.com",
            headers: {
                ...(token ? { Authorization: `token ${token}` } : {}),
                Accept: "application/vnd.github.v3+json",
                "User-Agent": "ASCII-Pet-Buddy-CLI/1.0",
            },
            timeout: 10000,
        });
        // Extract rate limit from every response
        this.http.interceptors.response.use((res) => {
            this.updateRateLimit(res.headers);
            return res;
        }, (err) => {
            if (err.response)
                this.updateRateLimit(err.response.headers);
            return Promise.reject(err);
        });
    }
    updateRateLimit(headers) {
        const remaining = parseInt(headers["x-ratelimit-remaining"] || "-1");
        const reset = parseInt(headers["x-ratelimit-reset"] || "0");
        const limit = parseInt(headers["x-ratelimit-limit"] || "60");
        if (remaining >= 0) {
            this.rateLimit = { remaining, reset, limit };
            if (this.config.cacheData) {
                this.config.cacheData.rateLimit = this.rateLimit;
                saveConfig(this.config);
            }
        }
    }
    getRateLimit() {
        // Try from memory first, then cache
        if (this.rateLimit)
            return this.rateLimit;
        return this.config.cacheData?.rateLimit ?? null;
    }
    isRateLimited() {
        const rl = this.getRateLimit();
        if (!rl)
            return false;
        return rl.remaining < 5; // keep 5 req buffer
    }
    rateLimitResetIn() {
        const rl = this.getRateLimit();
        if (!rl)
            return 0;
        return Math.max(0, rl.reset * 1000 - Date.now());
    }
    canFetch() {
        if (this.isRateLimited()) {
            const secs = Math.ceil(this.rateLimitResetIn() / 1000);
            return { ok: false, reason: `Rate limited! Resets in ${secs}s` };
        }
        if (this.config.lastFetch) {
            const elapsed = Date.now() - new Date(this.config.lastFetch).getTime();
            if (elapsed < MIN_FETCH_INTERVAL_MS) {
                const wait = Math.ceil((MIN_FETCH_INTERVAL_MS - elapsed) / 1000);
                return { ok: false, reason: `Using cache. Next fetch in ${wait}s` };
            }
        }
        return { ok: true };
    }
    isCacheValid() {
        if (!this.config.lastFetch || !this.config.cacheData)
            return false;
        return (Date.now() - new Date(this.config.lastFetch).getTime() < CACHE_TTL_MS);
    }
    async fetchAll() {
        // Return cache if still valid
        if (this.isCacheValid() && this.config.cacheData) {
            return this.config.cacheData;
        }
        const check = this.canFetch();
        if (!check.ok && this.config.cacheData) {
            return this.config.cacheData; // serve stale cache
        }
        try {
            const [userRes, reposRes, eventsRes] = await Promise.all([
                this.http.get(`/users/${this.username}`),
                this.http.get(`/users/${this.username}/repos?sort=updated&per_page=15`),
                this.http.get(`/users/${this.username}/events?per_page=30`),
            ]);
            const repos = reposRes.data;
            const events = eventsRes.data;
            const user = userRes.data;
            const totalStars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
            // Fetch recent commits from top repo (1 extra request)
            let commits = [];
            if (repos.length > 0) {
                try {
                    const commitRes = await this.http.get(`/repos/${this.username}/${repos[0].name}/commits?per_page=10`);
                    commits = commitRes.data;
                }
                catch {
                    commits = [];
                }
            }
            const cache = {
                repos,
                events,
                commits,
                user,
                totalStars,
                rateLimit: this.rateLimit,
            };
            this.config.cacheData = cache;
            this.config.lastFetch = new Date().toISOString();
            saveConfig(this.config);
            return cache;
        }
        catch (err) {
            // If request fails but we have cache, return it
            if (this.config.cacheData)
                return this.config.cacheData;
            throw err;
        }
    }
    async checkRateLimit() {
        const res = await this.http.get("/rate_limit");
        const { rate } = res.data;
        this.rateLimit = {
            remaining: rate.remaining,
            reset: rate.reset,
            limit: rate.limit,
        };
        return this.rateLimit;
    }
    calculateHunger(events) {
        const oneDayMs = 24 * 60 * 60 * 1000;
        const recent = events.filter((e) => Date.now() - new Date(e.created_at).getTime() < oneDayMs).length;
        return Math.max(0, Math.round(((10 - Math.min(recent, 10)) / 10) * 100));
    }
    calculateCalories(events) {
        return events.slice(0, 15).reduce((sum, e) => {
            const food = EVENT_FOOD_MAP[e.type];
            return sum + (food?.cal ?? 3);
        }, 0);
    }
}
