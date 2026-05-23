import chalk from "chalk";
import { PetData, AppConfig, getPetAge, CacheData } from "./store.js";

type Chalk = typeof chalk;
import { PetMood, getMoodColor, getMoodEmoji, getSpeciesEmoji,
         getPetFrame, progressBar, coloredBar, truncate,
         formatTimeAgo, getLanguageColor, EVENT_FOOD_MAP,
         SPINNERS } from "./animations.js";
import { RateLimit } from "./github.js";

// Track how many lines the last dashboard occupied so we can overwrite in place
let lastDashboardLines = 0;
let lastAnswerLines = 0;
let pendingAnswerLines = 0;
let isFirstRender = true;

export function resetDashboardLineCount(): void {
  lastDashboardLines = 0;
}

export function recordOutput(text: string): void {
  if (!text) return;
  const width = W();
  // If it ends with \n, the last split element is empty and doesn't represent a new line to erase
  const lines = text.endsWith("\n") ? text.slice(0, -1).split("\n") : text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const visible = line.replace(/\x1B\[[0-9;]*m/g, "").length;
    pendingAnswerLines += Math.max(1, Math.ceil(visible / width));
  }
}

export function trackedLog(...args: any[]): void {
  const msg = args.map(arg => String(arg)).join(" ");
  recordOutput(msg + "\n");
  console.log(msg);
}

export function eraseLastAnswer(): void {
  const totalUp = lastDashboardLines + lastAnswerLines;
  if (totalUp > 0) {
    process.stdout.write(`\x1b[${totalUp}A\x1b[0J`);
    lastDashboardLines = 0;
    lastAnswerLines = 0;
  }
}

// ─── TERMINAL UTILS ────────────────────────────────────────────────────────────
export function cls(): void {
  process.stdout.write("\x1Bc");
  isFirstRender = true;
  lastDashboardLines = 0;
  lastAnswerLines = 0;
  pendingAnswerLines = 0;
}

function W(): number {
  return Math.min(process.stdout.columns || 88, 92);
}

function hr(ch = "─", color: Chalk = chalk.gray): string {
  return color(ch.repeat(W()));
}

function box(
  title: string,
  titleColor: Chalk,
  borderColor: Chalk,
  w = W()
): { top: string; mid: string; bot: string } {
  const inner = w - 2;
  const titleStr = ` ${title} `;
  const left  = Math.floor((inner - titleStr.length) / 2);
  const right = inner - titleStr.length - left;
  return {
    top: borderColor("╭") + borderColor("─".repeat(left)) + titleColor(titleStr) + borderColor("─".repeat(right)) + borderColor("╮"),
    mid: borderColor("├") + borderColor("─".repeat(inner)) + borderColor("┤"),
    bot: borderColor("╰") + borderColor("─".repeat(inner)) + borderColor("╯"),
  };
}

function pad(text: string, width: number): string {
  const visible = text.replace(/\x1B\[[0-9;]*m/g, "").length;
  return text + " ".repeat(Math.max(0, width - visible));
}

// ─── MAIN DASHBOARD ────────────────────────────────────────────────────────────
export function renderDashboard(opts: {
  pet: PetData;
  mood: PetMood;
  frame: number;
  tick: number;
  config: AppConfig;
  cache: CacheData | null;
  rateLimit: RateLimit | null;
  statusMsg: string;
  snoozeMsg: string | null;
  petReaction: string | null;
}): void {
  const { pet, mood, frame, tick, cache, rateLimit, statusMsg, snoozeMsg, petReaction } = opts;

  const w = W();
  const moodColor  = getMoodColor(mood);
  const moodEmoji  = getMoodEmoji(mood);
  const specEmoji  = getSpeciesEmoji(pet.species);
  const age        = getPetAge(pet.birthday);
  const spin       = SPINNERS.dots[tick % SPINNERS.dots.length];
  const foodSpin   = SPINNERS.food[tick % SPINNERS.food.length];
  const heartSpin  = SPINNERS.hearts[tick % SPINNERS.hearts.length];
  const out: string[] = [];

  // ── TOP BANNER ──────────────────────────────────────────────────────────────
  out.push("");
  out.push(chalk.hex("#FF69B4")("  ╔" + "═".repeat(w - 4) + "╗"));
  out.push(
    chalk.hex("#FF69B4")("  ║ ") +
    chalk.hex("#FFD700").bold(
      centerFit(`${specEmoji} ASCII PET BUDDY  ·  GitHub Watcher ${specEmoji}`, w - 6)
    ) +
    chalk.hex("#FF69B4")(" ║")
  );
  out.push(
    chalk.hex("#FF69B4")("  ║ ") +
    chalk.cyan(centerFit(`Feed your pet by committing code!  ${foodSpin}`, w - 6)) +
    chalk.hex("#FF69B4")(" ║")
  );
  out.push(chalk.hex("#FF69B4")("  ╚" + "═".repeat(w - 4) + "╝"));
  out.push("");

  // ── PET + INFO COLUMNS ──────────────────────────────────────────────────────
  const petLines  = getPetFrame(pet.species, mood, frame);
  const infoLines = buildInfoColumn(pet, mood, moodEmoji, heartSpin, age, cache);
  const statsLines = buildStatsColumn(pet, cache, rateLimit, tick, spin);

  const colW1 = 14;
  const colW2 = 28;
  const colW3 = w - colW1 - colW2 - 6;
  const maxRows = Math.max(petLines.length, infoLines.length, statsLines.length);

  out.push(hr("─", moodColor));
  for (let i = 0; i < maxRows; i++) {
    const c1 = petLines[i]   ? moodColor(petLines[i].padEnd(colW1))   : " ".repeat(colW1);
    const c2 = infoLines[i]  ? pad(infoLines[i],  colW2)              : " ".repeat(colW2);
    const c3 = statsLines[i] ? pad(statsLines[i], colW3)              : " ".repeat(colW3);
    out.push(`  ${c1}   ${c2}  ${c3}`);
  }
  out.push(hr("─", moodColor));
  out.push("");

  // ── SNOOZE / PET REACTION OVERLAY ───────────────────────────────────────────
  if (snoozeMsg) {
    out.push(chalk.hex("#9B59B6").bold(`  💤 ${snoozeMsg}`));
    out.push("");
  }
  if (petReaction) {
    out.push(moodColor.bold(`  ${specEmoji} ${petReaction}`));
    out.push("");
  }

  // ── GITHUB EVENTS FEED ──────────────────────────────────────────────────────
  if (cache?.events?.length) {
    const b = box("🎯  GitHub Activity", chalk.hex("#FFD700").bold, chalk.hex("#FFD700"));
    out.push(`  ${b.top}`);
    const recent = cache.events.slice(0, 5);
    recent.forEach((ev: any) => {
      const food = EVENT_FOOD_MAP[ev.type] ?? { emoji: "📌", name: ev.type, cal: 1 };
      const time = formatTimeAgo(ev.created_at);
      const repo = chalk.white(truncate(ev.repo?.name ?? "?", 22).padEnd(24));
      const evName = chalk.hex("#FFD700")(truncate(
        ev.type.replace("Event", "").replace(/([A-Z])/g, " $1").trim(), 16
      ).padEnd(18));
      const msg = ev.payload?.commits?.[0]?.message
        ? chalk.gray(" · " + truncate(ev.payload.commits[0].message, 22))
        : "";
      out.push(`  ${chalk.hex("#FFD700")("│")} ${food.emoji} ${evName} ${repo} ${time}${msg}`);
    });
    out.push(`  ${b.bot}`);
    out.push("");
  }

  // ── COMMIT LOG ──────────────────────────────────────────────────────────────
  if (cache?.commits?.length) {
    const b = box("💾  Recent Commits", chalk.hex("#FF69B4").bold, chalk.hex("#FF69B4"));
    out.push(`  ${b.top}`);
    cache.commits.slice(0, 4).forEach((c: any) => {
      const sha    = chalk.gray(c.sha.slice(0, 7));
      const msg    = chalk.white(truncate(c.commit.message.split("\n")[0], 48));
      const author = chalk.cyan(truncate(c.commit.author.name, 18));
      const time   = formatTimeAgo(c.commit.author.date);
      out.push(`  ${chalk.hex("#FF69B4")("│")} ${sha} ${msg}`);
      out.push(`  ${chalk.hex("#FF69B4")("│")}         ${chalk.gray("by")} ${author}  ${time}`);
    });
    out.push(`  ${b.bot}`);
    out.push("");
  }

  // ── TOP REPOS ───────────────────────────────────────────────────────────────
  if (cache?.repos?.length) {
    const b = box("📦  Repositories", chalk.hex("#00FF87").bold, chalk.hex("#00FF87"));
    out.push(`  ${b.top}`);
    cache.repos.slice(0, 4).forEach((r: any, i: number) => {
      const num     = chalk.gray(`${(i + 1).toString().padStart(2)}.`);
      const priv    = r.private ? chalk.red("🔒") : chalk.green("🌍");
      const name    = chalk.white.bold(truncate(r.name, 20).padEnd(22));
      const lang    = r.language
        ? getLanguageColor(r.language)(truncate(`[${r.language}]`, 10).padEnd(12))
        : chalk.gray("[Unknown]");
      const stars   = chalk.yellow(`⭐${r.stargazers_count}`).padEnd(6);
      const forks   = chalk.cyan(`🍴${r.forks_count}`).padEnd(5);
      const issues  = chalk.red(`🐛 ${r.open_issues_count}`);
      const updated = formatTimeAgo(r.updated_at);
      out.push(`  ${chalk.hex("#00FF87")("│")} ${num} ${priv} ${name} ${lang} ${stars} ${forks} ${issues}  ${updated}`);
      if (r.description) {
        out.push(`  ${chalk.hex("#00FF87")("│")}      ${chalk.gray(truncate(r.description, 55))}`);
      }
    });
    out.push(`  ${b.bot}`);
    out.push("");
  }

  // ── WHAT PET ATE ────────────────────────────────────────────────────────────
  if (cache?.events?.length) {
    const b = box("🍽️  What Pet Ate", chalk.hex("#FFA500").bold, chalk.hex("#FFA500"));
    out.push(`  ${b.top}`);
    const counts: Record<string, number> = {};
    cache.events.forEach((e: any) => { counts[e.type] = (counts[e.type] || 0) + 1; });
    Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 4)
      .forEach(([type, count]) => {
        const food = EVENT_FOOD_MAP[type] ?? { emoji: "📌", name: type, cal: 1 };
        const bar  = chalk.hex("#FFA500")(progressBar(count, 12, 12));
        const name = chalk.white(food.name.padEnd(18));
        const cal  = chalk.hex("#FFD700")(`+${food.cal * count} cal`);
        out.push(
          `  ${chalk.hex("#FFA500")("│")} ${food.emoji} ${name} ${bar} x${chalk.bold(count)} ${cal}`
        );
      });
    out.push(`  ${b.bot}`);
    out.push("");
  }

  // ── STATUS BAR ──────────────────────────────────────────────────────────────
  out.push(hr("═", moodColor));
  const rl = rateLimit
    ? ` ${chalk.gray("·")} ${chalk.cyan(`API: ${rateLimit.remaining}/${rateLimit.limit}`)}`
    : "";
  const nextFetch = opts.config.lastFetch
    ? (() => {
        const secs = Math.max(0, Math.ceil((5 * 60 * 1000 - (Date.now() - new Date(opts.config.lastFetch!).getTime())) / 1000));
        return secs > 0 ? chalk.gray(` · next fetch in ${secs}s`) : chalk.green(" · ready to fetch");
      })()
    : "";

  out.push(
    `  ${chalk.gray(spin)} ${chalk.gray(statusMsg)}${rl}${nextFetch}  ${chalk.gray("·")}  ${chalk.dim("type /help for commands")}`
  );
  out.push(hr("─", chalk.gray));
  out.push("");

  const content = out.join("\n") + "\n\n";   // extra space so prompt has room below dashboard

  // === SMART IN-PLACE REDRAW (no full clear, preserves command history) ===
  if (lastDashboardLines > 0) {
    // Move cursor up to the start of the previous dashboard block and clear down
    process.stdout.write(`\x1b[${lastDashboardLines}A\x1b[0J`);
  } else {
    // We are starting a new dashboard block after a command output (or at startup)
    lastAnswerLines = pendingAnswerLines;
    pendingAnswerLines = 0;

    if (isFirstRender) {
      // Very first dashboard after startup — do one clean full clear
      process.stdout.write("\x1b[2J\x1b[H");
      isFirstRender = false;
      lastAnswerLines = 0;
    }
  }

  process.stdout.write(content);

  // Remember how many lines we just printed for the next update
  lastDashboardLines = content.split("\n").length;
}

function centerFit(text: string, width: number): string {
  const visible = text.replace(/\x1B\[[0-9;]*m/g, "").length;
  if (visible >= width) return text.slice(0, width);
  const left = Math.floor((width - visible) / 2);
  const right = width - visible - left;
  return " ".repeat(left) + text + " ".repeat(right);
}

function buildInfoColumn(
  pet: PetData,
  mood: PetMood,
  moodEmoji: string,
  heartSpin: string,
  age: ReturnType<typeof getPetAge>,
  cache: CacheData | null
): string[] {
  const moodColor  = getMoodColor(mood);
  const specEmoji  = getSpeciesEmoji(pet.species);

  return [
    chalk.hex("#FFD700").bold(`${specEmoji} ${pet.name}`),
    chalk.gray(`${pet.species} · ${pet.personality}`),
    "",
    `${moodEmoji} ${moodColor.bold(mood.toUpperCase())}  ${heartSpin}`,
    "",
    chalk.white("🎂 Age:") + chalk.cyan(` ${age.formatted}`),
    chalk.white("🍽️  Hunger:") + ` ${hungerBar(pet.hunger)}`,
    chalk.white("😊 Happy: ") + ` ${coloredBar(pet.happiness, 100, 12)} ${Math.round(pet.happiness)}%`,
    chalk.white("⚡ Energy: ") + ` ${coloredBar(pet.energy, 100, 12)} ${Math.round(pet.energy)}%`,
    "",
    chalk.white("🐾 Pets:  ") + chalk.hex("#FF69B4")(pet.totalPets.toString()),
    chalk.white("💾 Commits: ") + chalk.green(pet.totalCommitsEaten.toString()),
    chalk.white("⭐ Stars: ") + chalk.yellow(pet.totalStarsCollected.toString()),
  ];
}

function buildStatsColumn(
  pet: PetData,
  cache: CacheData | null,
  rateLimit: RateLimit | null,
  tick: number,
  spin: string
): string[] {
  const lines: string[] = [];

  if (cache?.user) {
    const u = cache.user;
    lines.push(chalk.hex("#00BFFF").bold(`👤 ${u.name || u.login}`));
    lines.push(chalk.gray(`@${u.login}`));
    if (u.bio) lines.push(chalk.gray(truncate(u.bio, 28)));
    lines.push("");
    lines.push(chalk.white("📁 Repos:  ") + chalk.cyan(u.public_repos));
    lines.push(chalk.white("👥 Followers: ") + chalk.hex("#FF69B4")(u.followers));
    lines.push(chalk.white("⭐ Stars:  ") + chalk.yellow(cache.totalStars));
    lines.push("");
  } else {
    lines.push(chalk.gray("  No GitHub data"));
    lines.push(chalk.gray("  Use /settoken to"));
    lines.push(chalk.gray("  connect GitHub"));
    lines.push("");
  }

  if (rateLimit) {
    const pct    = rateLimit.remaining / rateLimit.limit;
    const bar    = progressBar(rateLimit.remaining, rateLimit.limit, 12);
    const color  = pct > 0.5 ? chalk.green : pct > 0.2 ? chalk.yellow : chalk.red;
    const resetIn = Math.max(0, rateLimit.reset * 1000 - Date.now());
    const resetMin = Math.ceil(resetIn / 60000);
    lines.push(chalk.white("🔑 Rate Limit:"));
    lines.push(`   ${color(bar)} ${rateLimit.remaining}/${rateLimit.limit}`);
    lines.push(chalk.gray(`   resets in ${resetMin}m`));
    lines.push("");
  }

  if (pet.isSnoozing && pet.snoozeUntil) {
    const remaining = Math.max(0, new Date(pet.snoozeUntil).getTime() - Date.now());
    const mins = Math.ceil(remaining / 60000);
    lines.push(chalk.hex("#9B59B6").bold(`💤 Snoozing...`));
    lines.push(chalk.gray(`   wakes in ${mins}m`));
    lines.push("");
  }

  lines.push(chalk.gray(`  ${spin} Last update:`));
  lines.push(chalk.gray(`  ${new Date().toLocaleTimeString()}`));

  return lines;
}

function hungerBar(hunger: number): string {
  const inv = 100 - hunger; // invert: full = 100, starving = 0
  const bar = progressBar(inv, 100, 12);
  if (hunger > 70) return chalk.red(bar)   + chalk.red(` ${Math.round(hunger)}% 😿`);
  if (hunger > 40) return chalk.yellow(bar) + chalk.yellow(` ${Math.round(hunger)}%`);
  return chalk.green(bar) + chalk.green(` full`);
}

// ─── SETUP WIZARD ──────────────────────────────────────────────────────────────
export function renderSetup(): void {
  cls();
  resetDashboardLineCount();
  const text = chalk.hex("#FF69B4")(`
  ╔══════════════════════════════════════╗
  ║   🐾  ASCII Pet Buddy Setup  🐾      ║
  ╚══════════════════════════════════════╝
  `);
  trackedLog(text);
  trackedLog(chalk.cyan("  Let's set up your new digital pet!"));
  trackedLog(chalk.gray("  Your pet watches your GitHub and gets hungry without commits!\n"));
}

export function renderHelp(): void {
  resetDashboardLineCount();
  const text = chalk.hex("#FFD700")(`
  ╭──────────────────────────────────────────╮
  │  🐾  ASCII Pet Buddy - Commands           │
  ├──────────────────────────────────────────┤
  │  /status     Show dashboard               │
  │  /pet        Pet your buddy               │
  │  /snooze [m] Sleep (5 min default)        │
  │  /feed       Fetch GitHub & feed          │
  │  /settoken   Set GitHub token             │
  │  /ratelimit  Show API rate limit          │
  │  /rename <n> Rename pet                   │
  │  /stats      Detailed stats               │
  │  /commits    Recent commits               │
  │  /repos      Top repos                    │
  │  /help       This help                    │
  │  /erase-answer Erase last command output  │
  │  /quit       Exit                         │
  ╰──────────────────────────────────────────╯
  `);
  trackedLog(text);
}

export function renderLoading(msg: string, frame: number): void {
  const spin = SPINNERS.food[frame % SPINNERS.food.length];
  process.stdout.write(`\r  ${spin}  ${chalk.cyan(msg)}   `);
}

export function renderInline(msg: string, color: Chalk = chalk.white): void {
  resetDashboardLineCount();
  const text = `\n  ${color(msg)}\n`;
  recordOutput(text + "\n");
  console.log(text);
}
