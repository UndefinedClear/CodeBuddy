import * as readline from "readline";
import chalk from "chalk";
import { AppConfig, PetData, createDefaultPet, loadConfig,
         saveConfig, getPetAge } from "./store.js";
import { PetMood, getMoodColor, getSpeciesEmoji,
         formatTimeAgo, getLanguageColor, truncate,
         EVENT_FOOD_MAP, progressBar, coloredBar } from "./animations.js";
import { GitHubClient, RateLimit } from "./github.js";
import { petThePet, snoozePet, feedPet, collectStars } from "./pet.js";
import { renderHelp, renderInline, renderLoading, renderSetup, trackedLog, eraseLastAnswer } from "./renderer.js";

type AppState = {
  config: AppConfig;
  client: GitHubClient | null;
  mood: PetMood;
  rateLimit: RateLimit | null;
  statusMsg: string;
  snoozeMsg: string | null;
  petReaction: string | null;
  lastPetTime: number;
};

// ─── SETUP WIZARD ──────────────────────────────────────────────────────────────
export async function runSetupWizard(
  rl: readline.Interface
): Promise<AppConfig> {
  renderSetup();

  const ask = (q: string): Promise<string> =>
    new Promise((res) => rl.question(chalk.cyan(q), (a) => res(a.trim())));

  trackedLog(chalk.yellow("  🐱 Species choices: cat, dog, bunny, fox, hamster"));
  const species = await ask("  Pick your pet species: ") as PetData["species"];
  const validSpecies = ["cat", "dog", "bunny", "fox", "hamster"];
  const chosenSpecies = validSpecies.includes(species) ? species : "cat";

  const name = (await ask(`  Name your ${chosenSpecies}: `)) || "Buddy";

  trackedLog(chalk.yellow("\n  🎭 Personality choices: playful, lazy, energetic, grumpy, sweet"));
  const personality = await ask("  Pick personality: ") as PetData["personality"];
  const validPersonality = ["playful", "lazy", "energetic", "grumpy", "sweet"];
  const chosenPersonality = validPersonality.includes(personality) ? personality : "playful";

  trackedLog(chalk.gray("\n  🔑 GitHub Integration (optional but fun!)"));
  trackedLog(chalk.gray("  Get a token at: https://github.com/settings/tokens"));
  trackedLog(chalk.gray("  Required scopes: repo, read:user\n"));
  const token    = await ask("  GitHub Personal Access Token (leave blank to skip): ");
  const username = token ? await ask("  GitHub Username: ") : "";

  const config: AppConfig = {
    githubToken:    token    || null,
    githubUsername: username || null,
    petData:        createDefaultPet(name, chosenSpecies, chosenPersonality),
    lastFetch:      null,
    cacheData:      null,
  };

  saveConfig(config);

  trackedLog(chalk.hex("#00FF87")(`\n  ✅ ${name} the ${chosenSpecies} is ready! 🎉\n`));
  await new Promise((r) => setTimeout(r, 1200));
  return config;
}

// ─── COMMAND HANDLER ───────────────────────────────────────────────────────────
export async function handleCommand(
  input: string,
  state: AppState,
  rl: readline.Interface
): Promise<{ quit: boolean; refresh: boolean }> {
  const parts = input.trim().split(/\s+/);
  const cmd   = parts[0].toLowerCase();
  const args  = parts.slice(1);

  const pet    = state.config.petData!;
  const config = state.config;

  switch (cmd) {
    // ── /help ──────────────────────────────────────────────────────────────────
    case "/help":
      renderHelp();
      return { quit: false, refresh: false };

    // ── /pet ───────────────────────────────────────────────────────────────────
    case "/pet": {
      const now = Date.now();
      // Cooldown: 3s between pets
      if (now - state.lastPetTime < 3000) {
        renderInline("Slow down! Let your pet breathe! 😄", chalk.yellow);
        return { quit: false, refresh: false };
      }
      state.lastPetTime = now;
      const reactions = petThePet(pet, config);
      state.petReaction = reactions[0];
      state.mood = "loving";
      setTimeout(() => { state.petReaction = null; }, 4000);
      return { quit: false, refresh: true };
    }

    // ── /snooze ────────────────────────────────────────────────────────────────
    case "/snooze": {
      const mins = parseInt(args[0] || "5");
      const validMins = isNaN(mins) || mins < 1 ? 5 : Math.min(mins, 60);
      snoozePet(pet, config, validMins);
      state.mood = "sleeping";
      state.snoozeMsg = `${pet.name} is sleeping for ${validMins} minutes... 💤`;
      setTimeout(() => { state.snoozeMsg = null; }, 5000);
      renderInline(`${pet.name} is now snoozing for ${validMins}m! 😴`, chalk.hex("#9B59B6"));
      return { quit: false, refresh: true };
    }

    // ── /feed ──────────────────────────────────────────────────────────────────
    case "/feed": {
      if (!state.client) {
        renderInline("No GitHub connection! Use /settoken first.", chalk.red);
        return { quit: false, refresh: false };
      }
      const check = state.client.canFetch();
      if (!check.ok) {
        renderInline(`⏳ ${check.reason}`, chalk.yellow);
        return { quit: false, refresh: false };
      }
      renderInline("🍕 Force-fetching from GitHub...", chalk.cyan);
      try {
        // Reset lastFetch to allow forced fetch
        config.lastFetch = null;
        const cache = await state.client.fetchAll();
        state.rateLimit = state.client.getRateLimit();
        const calories = state.client.calculateCalories(cache.events);
        feedPet(pet, config, calories, cache.events.length);
        collectStars(pet, config, cache.totalStars - pet.totalStarsCollected);
        state.mood = "eating";
        state.statusMsg = `Fed ${pet.name} ${calories} calories from ${cache.events.length} events!`;
        setTimeout(() => { state.mood = "happy"; }, 3000);
        renderInline(`✅ ${pet.name} ate ${calories} calories! Nom nom! 🍕`, chalk.hex("#00FF87"));
      } catch (e: any) {
        renderInline(`❌ Fetch failed: ${e.message}`, chalk.red);
      }
      return { quit: false, refresh: true };
    }

    // ── /settoken ──────────────────────────────────────────────────────────────
    case "/settoken": {
      const ask = (q: string): Promise<string> =>
        new Promise((res) => rl.question(chalk.cyan(q), (a) => res(a.trim())));

      trackedLog(chalk.gray("\n  Get token at: https://github.com/settings/tokens"));
      trackedLog(chalk.gray("  Required scopes: repo, read:user\n"));
      const token    = await ask("  New GitHub Token: ");
      const username = await ask("  GitHub Username:  ");

      if (!token || !username) {
        renderInline("Token or username empty, skipping.", chalk.yellow);
        return { quit: false, refresh: false };
      }

      config.githubToken    = token;
      config.githubUsername = username;
      config.lastFetch      = null;
      config.cacheData      = null;
      saveConfig(config);

      // Recreate client
      state.client = new GitHubClient(token, username, config);

      // Test connection
      renderInline("Testing connection...", chalk.cyan);
      try {
        const rl2 = state.client.checkRateLimit();
        await rl2;
        state.rateLimit = state.client.getRateLimit();
        renderInline(`✅ Connected as @${username}! Rate limit: ${state.rateLimit?.remaining}/${state.rateLimit?.limit}`, chalk.hex("#00FF87"));
      } catch (e: any) {
        renderInline(`❌ Connection failed: ${e.message}`, chalk.red);
        config.githubToken = null;
        config.githubUsername = null;
        saveConfig(config);
      }
      return { quit: false, refresh: true };
    }

    // ── /ratelimit ─────────────────────────────────────────────────────────────
    case "/ratelimit": {
      if (!state.client) {
        renderInline("No GitHub client. Use /settoken first.", chalk.red);
        return { quit: false, refresh: false };
      }
      try {
        const rl2 = await state.client.checkRateLimit();
        state.rateLimit = rl2;
        const pct      = rl2.remaining / rl2.limit;
        const bar      = progressBar(rl2.remaining, rl2.limit, 14);
        const barColor = pct > 0.5 ? chalk.green : pct > 0.2 ? chalk.yellow : chalk.red;
        const resetIn  = Math.max(0, rl2.reset * 1000 - Date.now());
        const resetMin = Math.ceil(resetIn / 60000);

        trackedLog(chalk.hex("#00BFFF")(`
  ╭────────────────────────────────────╮
  │  🔑  GitHub API Rate Limit         │
  ├────────────────────────────────────┤
  │  Used: ${barColor(bar)} │
  │  Rem: ${chalk.white(`${rl2.remaining}`.padEnd(4))}/${rl2.limit}          │
  │  Resets in: ${chalk.cyan(`${resetMin}m`).padEnd(18)}│
  ╰────────────────────────────────────╯
        `));
      } catch (e: any) {
        renderInline(`❌ Failed: ${e.message}`, chalk.red);
      }
      return { quit: false, refresh: false };
    }

    // ── /rename ────────────────────────────────────────────────────────────────
    case "/rename": {
      const newName = args.join(" ").trim();
      if (!newName) {
        renderInline("Usage: /rename <new name>", chalk.yellow);
        return { quit: false, refresh: false };
      }
      const old = pet.name;
      pet.name = newName;
      saveConfig(config);
      renderInline(`✅ Renamed ${old} → ${chalk.bold(newName)}! 🎉`, chalk.hex("#00FF87"));
      return { quit: false, refresh: true };
    }

    // ── /stats ─────────────────────────────────────────────────────────────────
    case "/stats": {
      const age  = getPetAge(pet.birthday);
      const spec = getSpeciesEmoji(pet.species);
      const cache = config.cacheData;

      trackedLog(chalk.hex("#FFD700")(`
  ╭────────────────────────────────────────╮
  │  📊  Stats for ${spec} ${pet.name.padEnd(20)}│
  ├────────────────────────────────────────┤
  │  🎂 Age: ${chalk.cyan(age.formatted.padEnd(28))}│
  │  🐾 ${pet.species} · ${pet.personality.padEnd(22)}│
  │  🍽️ Hunger: ${hungerStr(pet.hunger).padEnd(26)}│
  │  Happy: ${coloredBar(pet.happiness, 100, 10)} ${Math.round(pet.happiness)}% │
  │  Energy:${coloredBar(pet.energy, 100, 10)} ${Math.round(pet.energy)}% │
  ├────────────────────────────────────────┤
  │  🐾 Pets: ${chalk.hex("#FF69B4")(pet.totalPets.toString().padEnd(6))}  💾 Commits: ${chalk.green(pet.totalCommitsEaten.toString().padEnd(6))} │
  │  ⭐ Stars: ${chalk.yellow(pet.totalStarsCollected.toString().padEnd(6))}                    │
  ├────────────────────────────────────────┤
  │  GitHub: ${cache?.user ? chalk.cyan(`@${cache.user.login}`.padEnd(26)) : chalk.gray("Not connected".padEnd(26))}│
  │  Repos: ${cache ? chalk.white(cache.repos.length.toString().padEnd(28)) : chalk.gray("N/A".padEnd(28))}│
  ╰────────────────────────────────────────╯
      `));
      return { quit: false, refresh: false };
    }

    // ── /commits ───────────────────────────────────────────────────────────────
    case "/commits": {
      const commits = config.cacheData?.commits;
      if (!commits?.length) {
        renderInline("No commit data. Use /feed to fetch.", chalk.yellow);
        return { quit: false, refresh: false };
      }
      trackedLog(chalk.hex("#FF69B4").bold("\n  💾 Recent Commits\n"));
      trackedLog(chalk.hex("#FF69B4")("  " + "─".repeat(60)));
      commits.forEach((c: any, i: number) => {
        const sha    = chalk.bgHex("#333333")(chalk.white(` ${c.sha.slice(0, 7)} `));
        const msg    = chalk.white.bold(truncate(c.commit.message.split("\n")[0], 40));
        const author = chalk.cyan(c.commit.author.name);
        const time   = formatTimeAgo(c.commit.author.date);
        const num    = chalk.gray(`${(i + 1).toString().padStart(2)}.`);
        trackedLog(`  ${num} ${sha} ${msg}`);
        trackedLog(`       ${chalk.gray("↳")} ${author}  ${time}`);
        if (c.commit.message.includes("\n")) {
          const body = c.commit.message.split("\n").slice(1).join(" ").trim();
          if (body) trackedLog(`       ${chalk.gray(truncate(body, 45))}`);
        }
      });
      trackedLog(chalk.hex("#FF69B4")("  " + "─".repeat(60) + "\n"));
      return { quit: false, refresh: false };
    }

    // ── /repos ─────────────────────────────────────────────────────────────────
    case "/repos": {
      const repos = config.cacheData?.repos;
      if (!repos?.length) {
        renderInline("No repo data. Use /feed to fetch.", chalk.yellow);
        return { quit: false, refresh: false };
      }
      trackedLog(chalk.hex("#00FF87").bold("\n  📦 Repositories\n"));
      trackedLog(chalk.hex("#00FF87")("  " + "─".repeat(65)));
      repos.forEach((r: any, i: number) => {
        const num   = chalk.gray(`${(i + 1).toString().padStart(2)}.`);
        const priv  = r.private ? chalk.red("🔒") : chalk.green("🌍");
        const name  = chalk.white.bold(truncate(r.name, 22).padEnd(24));
        const lang  = r.language
          ? getLanguageColor(r.language)(`[${r.language}]`.padEnd(12))
          : chalk.gray("[?] ");
        const stars = chalk.yellow(`⭐${r.stargazers_count}`.padEnd(5));
        const forks = chalk.cyan(`🍴${r.forks_count}`.padEnd(4));
        const iss   = chalk.red(`🐛${r.open_issues_count}`.padEnd(4));
        const upd   = formatTimeAgo(r.updated_at);
        trackedLog(`  ${num} ${priv} ${name} ${lang} ${stars} ${forks} ${iss} ${upd}`);
        if (r.description) {
          trackedLog(`       ${chalk.gray(truncate(r.description, 50))}`);
        }
      });
      trackedLog(chalk.hex("#00FF87")("  " + "─".repeat(65) + "\n"));
      return { quit: false, refresh: false };
    }

    // ── /erase-answer ──────────────────────────────────────────────────────────
    case "/erase-answer": {
      eraseLastAnswer();
      return { quit: false, refresh: true };
    }

    // ── /status ────────────────────────────────────────────────────────────────
    case "/status": {
      // Trigger a full dashboard render (main loop handles it)
      state.statusMsg = "Status refreshed!";
      return { quit: false, refresh: true };
    }

    // ── /quit ──────────────────────────────────────────────────────────────────
    case "/quit":
    case "/exit": {
      return { quit: true, refresh: false };
    }

    default:
      renderInline(
        `Unknown command: ${cmd}. Type /help for commands.`,
        chalk.red
      );
      return { quit: false, refresh: false };
  }
}

function hungerStr(h: number): string {
  if (h > 70) return chalk.red(`${Math.round(h)}% - HUNGRY!`);
  if (h > 40) return chalk.yellow(`${Math.round(h)}% - peckish`);
  return chalk.green(`${Math.round(h)}% - full`);
}
