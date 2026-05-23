import * as readline from "readline";
import chalk from "chalk";
import * as dotenv from "dotenv";
import { loadConfig, saveConfig } from "./store.js";
import { GitHubClient } from "./github.js";
import { calculateMood, tickPet, feedPet, collectStars } from "./pet.js";
import { PetMood, SPINNERS } from "./animations.js";
import { renderDashboard, renderInline, cls, resetDashboardLineCount } from "./renderer.js";
import { runSetupWizard, handleCommand } from "./commands.js";

dotenv.config();

// ─── MAIN ──────────────────────────────────────────────────────────────────────
async function main() {
  let config = loadConfig();

  // ── First-time setup ─────────────────────────────────────────────────────────
  const rl = readline.createInterface({
    input:  process.stdin,
    output: process.stdout,
    prompt: chalk.hex("#FF69B4").bold("  🐾 > "),
  });

  if (!config.petData) {
    config = await runSetupWizard(rl);
  }

  const pet = config.petData!;

  // ── Build GitHub client ───────────────────────────────────────────────────────
  let client: GitHubClient | null = null;
  if (config.githubToken && config.githubUsername) {
    client = new GitHubClient(config.githubToken, config.githubUsername, config);
  }

  // ── App state ────────────────────────────────────────────────────────────────
  const state = {
    config,
    client,
    mood:        calculateMood(pet, !!client) as PetMood,
    rateLimit:   client?.getRateLimit() ?? null,
    statusMsg:   "Watching your GitHub...",
    snoozeMsg:   null as string | null,
    petReaction: null as string | null,
    lastPetTime: 0,
  };

  let frame     = 0;
  let tick      = 0;
  let needsRender = true;

  // ── Initial data fetch ────────────────────────────────────────────────────────
  if (client) {
    try {
      const loadFrames = [0, 1, 2, 3];
      let lf = 0;
      const loadInt = setInterval(() => {
        process.stdout.write(
          `\r  ${SPINNERS.food[lf++ % SPINNERS.food.length]}  ${chalk.cyan("Fetching GitHub data...")}   `
        );
      }, 200);

      const cacheData = await client.fetchAll();
      clearInterval(loadInt);

      state.rateLimit = client.getRateLimit();
      const calories  = client.calculateCalories(cacheData.events);
      feedPet(pet, config, calories, cacheData.events.length);
      collectStars(pet, config, cacheData.totalStars - pet.totalStarsCollected);
      state.statusMsg = `${pet.name} ate ${calories} calories from ${cacheData.events.length} GitHub events!`;
    } catch (e: any) {
      state.statusMsg = `GitHub fetch failed: ${e.message}`;
    }
  } else {
    state.statusMsg = "No GitHub connected. Type /settoken to add one!";
  }

  state.mood = calculateMood(pet, !!client) as PetMood;

  // ── Animation loop (in-place redraw, no full screen clear) ────────────────────
  const animLoop = setInterval(() => {
    if (needsRender) {
      renderDashboard({
        pet,
        mood:       state.mood,
        frame,
        tick,
        config:     state.config,
        cache:      config.cacheData,
        rateLimit:  state.rateLimit,
        statusMsg:  state.statusMsg,
        snoozeMsg:  state.snoozeMsg,
        petReaction: state.petReaction,
      });
      needsRender = false;
      rl.prompt(true);   // restore input prompt after redraw
    }
    frame++;
    tick++;
  }, 650);

  // ── Pet tick (every 10s) ──────────────────────────────────────────────────────
  const petTick = setInterval(() => {
    tickPet(pet, config);
    state.mood = calculateMood(pet, !!client) as PetMood;
    needsRender = true;
  }, 10_000);

  // ── GitHub auto-fetch (every 5 min) ───────────────────────────────────────────
  const ghLoop = setInterval(async () => {
    if (!client) return;
    const check = client.canFetch();
    if (!check.ok) return;

    try {
      const cache = await client.fetchAll();
      state.rateLimit = client.getRateLimit();
      const calories  = client.calculateCalories(cache.events);
      feedPet(pet, config, calories, cache.events.length);
      collectStars(pet, config, cache.totalStars - pet.totalStarsCollected);
      state.mood      = "eating";
      state.statusMsg = `Auto-fed ${pet.name} ${calories} calories!`;
      needsRender     = true;
      setTimeout(() => {
        state.mood  = calculateMood(pet, true) as PetMood;
        needsRender = true;
      }, 2000);
    } catch {}
  }, 5 * 60 * 1000);

  // Periodic refresh for live clock / minor animation (cheap in-place overwrite)
  const renderTick = setInterval(() => { needsRender = true; }, 1200);

  // ── Prompt / command input ────────────────────────────────────────────────────
  // Move prompt below dashboard by printing newlines
  rl.prompt();

  rl.on("line", async (input) => {
    const trimmed = input.trim();
    if (!trimmed) { rl.prompt(); return; }

    if (!trimmed.startsWith("/")) {
      renderInline(
        `💬 ${pet.name} hears you! (Use /help for commands)`,
        chalk.hex("#FF69B4")
      );
      rl.prompt();
      return;
    }

    const result = await handleCommand(trimmed, state, rl);

    if (result.quit) {
      clearInterval(animLoop);
      clearInterval(petTick);
      clearInterval(ghLoop);
      clearInterval(renderTick);
      cls();
      console.log(chalk.hex("#FF69B4")(`
  ╭────────────────────────────────────╮
  │  ${getSpeciesArt(pet.species)}                           │
  │  Goodbye! ${pet.name} will miss you!  │
  │  Keep committing! 🚀               │
  ╰────────────────────────────────────╯
      `));
      rl.close();
      process.exit(0);
    }

    if (result.refresh) {
      state.mood  = calculateMood(pet, !!client) as PetMood;
      needsRender = true;
    } else {
      // Even if we don't refresh immediately, a command was just handled.
      // If it printed something, we must ensure the next natural render
      // doesn't overwrite it.
      resetDashboardLineCount();
    }

    rl.prompt();

    // Do NOT force immediate dashboard redraw after commands.
    // This prevents erasing the just-printed command result.
    // The next natural timer tick will append the updated dashboard
    // below the command output (so results stay in history).
  });

  rl.on("close", () => {
    clearInterval(animLoop);
    clearInterval(petTick);
    clearInterval(ghLoop);
    clearInterval(renderTick);
    process.exit(0);
  });
}

function getSpeciesArt(species: string): string {
  const arts: Record<string, string> = {
    cat:    "/\\_/\\  ( ^ω^ )",
    dog:    "/ \\/ \\  (^▽^ )",
    bunny:  "(\\ /)  ( ^ω^)",
    fox:    "/\\ /\\  (^▽^>)",
    hamster: "(◕‿◕) (つ♥つ)",
  };
  return arts[species] || arts.cat;
}

main().catch((e) => {
  console.error(chalk.red(`\n  Fatal: ${e.message}\n`));
  process.exit(1);
});
