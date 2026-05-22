import * as fs from "fs";
import * as path from "path";
import * as os from "os";
const CONFIG_DIR = path.join(os.homedir(), ".ascii-pet-buddy");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");
function ensureDir() {
    if (!fs.existsSync(CONFIG_DIR)) {
        fs.mkdirSync(CONFIG_DIR, { recursive: true });
    }
}
export function loadConfig() {
    ensureDir();
    if (!fs.existsSync(CONFIG_FILE)) {
        return {
            githubToken: null,
            githubUsername: null,
            petData: null,
            lastFetch: null,
            cacheData: null,
        };
    }
    try {
        const raw = fs.readFileSync(CONFIG_FILE, "utf-8");
        return JSON.parse(raw);
    }
    catch {
        return {
            githubToken: null,
            githubUsername: null,
            petData: null,
            lastFetch: null,
            cacheData: null,
        };
    }
}
export function saveConfig(config) {
    ensureDir();
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), "utf-8");
}
export function createDefaultPet(name, species, personality) {
    return {
        name,
        species,
        birthday: new Date().toISOString(),
        hunger: 30,
        happiness: 80,
        energy: 90,
        totalPets: 0,
        totalCommitsEaten: 0,
        totalStarsCollected: 0,
        isSnoozing: false,
        snoozeUntil: null,
        lastFed: null,
        personality,
    };
}
export function getPetAge(birthday) {
    const born = new Date(birthday).getTime();
    const now = Date.now();
    const diffMs = now - born;
    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    let formatted = "";
    if (days > 0)
        formatted += `${days}d `;
    if (hours > 0 || days > 0)
        formatted += `${hours}h `;
    if (minutes > 0 || hours > 0 || days > 0)
        formatted += `${minutes}m `;
    formatted += `${seconds}s`;
    return { days, hours, minutes, seconds, formatted };
}
