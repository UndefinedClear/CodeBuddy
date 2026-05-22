import { saveConfig, getPetAge } from "./store.js";
export function calculateMood(pet, hasGitHub) {
    // Check snooze
    if (pet.isSnoozing) {
        if (pet.snoozeUntil && Date.now() < new Date(pet.snoozeUntil).getTime()) {
            return "sleeping";
        }
        // Wake up!
        pet.isSnoozing = false;
        pet.snoozeUntil = null;
        pet.energy = Math.min(100, pet.energy + 40);
    }
    if (pet.hunger > 85)
        return "starving";
    if (pet.hunger > 65)
        return "hungry";
    // personality influence
    if (pet.personality === "grumpy" && pet.happiness < 50)
        return "grumpy";
    if (pet.personality === "lazy" && pet.energy < 40)
        return "sleeping";
    if (pet.happiness > 85 && pet.totalPets > 0)
        return "loving";
    if (pet.totalStarsCollected > 50)
        return "excited";
    if (pet.happiness > 70 && !hasGitHub)
        return "content";
    if (pet.happiness > 70)
        return "happy";
    if (pet.energy < 25)
        return "sleeping";
    if (pet.happiness < 30)
        return "bored";
    return "content";
}
export function tickPet(pet, config) {
    const now = Date.now();
    // Wake from snooze
    if (pet.isSnoozing && pet.snoozeUntil) {
        if (now >= new Date(pet.snoozeUntil).getTime()) {
            pet.isSnoozing = false;
            pet.snoozeUntil = null;
            pet.energy = Math.min(100, pet.energy + 40);
        }
        else {
            // While sleeping, restore energy
            pet.energy = Math.min(100, pet.energy + 0.1);
            saveConfig(config);
            return;
        }
    }
    const age = getPetAge(pet.birthday);
    const aliveHours = age.days * 24 + age.hours + age.minutes / 60;
    // Hunger increases over time - slower with more activity
    const hungerRate = pet.personality === "lazy" ? 0.15 : 0.2;
    pet.hunger = Math.min(100, pet.hunger + hungerRate);
    // Energy decreases slowly
    pet.energy = Math.max(0, pet.energy - 0.05);
    // Happiness decreases if hungry
    if (pet.hunger > 60) {
        pet.happiness = Math.max(0, pet.happiness - 0.1);
    }
    // After 24h no food, pet gets very sad
    if (aliveHours > 1 && !pet.lastFed) {
        pet.happiness = Math.max(0, pet.happiness - 0.2);
    }
    saveConfig(config);
}
export function feedPet(pet, config, calories, eventCount) {
    pet.hunger = Math.max(0, pet.hunger - calories * 0.8);
    pet.happiness = Math.min(100, pet.happiness + calories * 0.3);
    pet.energy = Math.min(100, pet.energy + calories * 0.1);
    pet.totalCommitsEaten += eventCount;
    pet.lastFed = new Date().toISOString();
    saveConfig(config);
}
export function petThePet(pet, config) {
    pet.totalPets++;
    pet.happiness = Math.min(100, pet.happiness + 15);
    pet.energy = Math.min(100, pet.energy + 5);
    saveConfig(config);
    const responses = {
        cat: [
            "*purrs loudly* 😻",
            "*slow blinks at you* 💕",
            "*headbutts your hand* 🐱",
            "*kneads happily* ♥",
            "*chirps and trills* ✨",
        ],
        dog: [
            "*tail wagging intensifies* 🐶",
            "*licks your face* 💕",
            "*happy zoomies!* ⚡",
            "*brings you a toy* 🎾",
            "*rolls over for belly rubs* ♥",
        ],
        bunny: [
            "*binkies with joy!* 🐰",
            "*licks your finger* 💕",
            "*nose twitches happily* ♥",
            "*thumps with excitement* ⚡",
            "*flops over contentedly* ✨",
        ],
        fox: [
            "*yips happily* 🦊",
            "*curls tail around you* 💕",
            "*nuzzles your hand* ♥",
            "*does a happy pounce* ⚡",
            "*chittering with joy* ✨",
        ],
        hamster: [
            "*cheeks puff up* 🐹",
            "*spins the wheel faster* ⚡",
            "*stuffs cheeks with joy* 💕",
            "*tiny happy squeaks* ♥",
            "*runs in excited circles* ✨",
        ],
    };
    const list = responses[pet.species];
    return [list[pet.totalPets % list.length]];
}
export function snoozePet(pet, config, minutes) {
    pet.isSnoozing = true;
    pet.snoozeUntil = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    saveConfig(config);
}
export function collectStars(pet, config, stars) {
    pet.totalStarsCollected += stars;
    if (stars > 0) {
        pet.happiness = Math.min(100, pet.happiness + Math.min(stars * 0.5, 20));
    }
    saveConfig(config);
}
