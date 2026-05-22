import chalk from "chalk";
// ─── CAT FRAMES ────────────────────────────────────────────────────────────────
const CAT_FRAMES = {
    happy: [
        [
            "   /\\_/\\  ",
            "  ( ^ω^ ) ",
            "   > ♥ <  ",
            "  /|   |\\  ",
        ],
        [
            "   /\\_/\\  ",
            "  ( ^▽^ ) ",
            "   > ♥ <  ",
            "  /|   |\\  ",
        ],
    ],
    hungry: [
        [
            "   /\\_/\\  ",
            "  ( >ω< ) ",
            "  ~~~ ~~~  ",
            "  /|   |\\  ",
        ],
        [
            "   /\\_/\\  ",
            "  ( >_< ) ",
            "  ~~~ ~~~  ",
            "   |   |   ",
        ],
    ],
    starving: [
        [
            "   /\\_/\\  ",
            "  ( x_x ) ",
            "  *growl*  ",
            "  /|   |\\  ",
        ],
        [
            "   /\\_/\\  ",
            "  ( ;_; ) ",
            "  *growl*  ",
            "   |   |   ",
        ],
    ],
    eating: [
        [
            "   /\\_/\\  ",
            "  ( ^ε^ ) ",
            "  nom nom  ",
            "  /|   |\\  ",
        ],
        [
            "   /\\_/\\  ",
            "  ( ^3^ ) ",
            "  NOM NOM  ",
            "  /|   |\\  ",
        ],
        [
            "   /\\_/\\  ",
            "  ( *ε* ) ",
            "  chomp!   ",
            "  /|   |\\  ",
        ],
    ],
    excited: [
        [
            "   /\\_/\\  ",
            "  (*≧▽≦*) ",
            "  !! !! !! ",
            " ╱|   |╲  ",
        ],
        [
            "   /\\_/\\  ",
            "  (ﾉ◕ヮ◕)ﾉ",
            "  ★ ★ ★   ",
            "  |╱   ╲|  ",
        ],
    ],
    sleeping: [
        [
            "   /\\_/\\  ",
            "  ( -.- ) ",
            "   zzZ...  ",
            "  [_____]  ",
        ],
        [
            "   /\\_/\\  ",
            "  ( -.-)z ",
            "   zZZ...  ",
            "  [_____]  ",
        ],
        [
            "   /\\_/\\  ",
            "  ( -.- ) ",
            "   ZZzzZ   ",
            "  [_____]  ",
        ],
    ],
    content: [
        [
            "   /\\_/\\  ",
            "  ( ´▽｀) ",
            "   ~ ~ ~   ",
            "  /|   |\\  ",
        ],
    ],
    bored: [
        [
            "   /\\_/\\  ",
            "  ( -_- ) ",
            "   . . .   ",
            "  /|   |\\  ",
        ],
        [
            "   /\\_/\\  ",
            "  ( ¬_¬ ) ",
            "  *yawn*   ",
            "  /|   |\\  ",
        ],
    ],
    loving: [
        [
            "   /\\_/\\  ",
            "  ( ♥ω♥ ) ",
            "   ♥ ♥ ♥  ",
            "  /|   |\\  ",
        ],
        [
            "   /\\_/\\  ",
            "  (*♥ω♥*) ",
            "  ♥♥ ♥♥♥  ",
            "  /|   |\\  ",
        ],
    ],
    grumpy: [
        [
            "   /\\_/\\  ",
            "  ( >:< ) ",
            "  *hiss!*  ",
            "  /|   |\\  ",
        ],
        [
            "   /\\_/\\  ",
            "  ( ò_ó ) ",
            "  *HISS!*  ",
            "   |   |   ",
        ],
    ],
};
// ─── DOG FRAMES ────────────────────────────────────────────────────────────────
const DOG_FRAMES = {
    happy: [
        [
            " / \\  / \\ ",
            "( ^ω^  ʖ)",
            " \\  wag  / ",
            "  |___|   ",
        ],
        [
            " / \\  / \\ ",
            "( ^▽^  ʖ)",
            " \\ WAG!  / ",
            "  |___|   ",
        ],
    ],
    hungry: [
        [
            " / \\  / \\ ",
            "( >ω<  ʖ)",
            " \\ ~~~  / ",
            "  |___|   ",
        ],
        [
            " / \\  / \\ ",
            "( ;ω;  ʖ)",
            " \\ ...  / ",
            "  |___|   ",
        ],
    ],
    starving: [
        [
            " / \\  / \\ ",
            "( x_x  ʖ)",
            " *whimper* ",
            "  |___|   ",
        ],
        [
            " / \\  / \\ ",
            "( ;_; ʖ) ",
            " *HOWL!*  ",
            "  |___|   ",
        ],
    ],
    eating: [
        [
            " / \\  / \\ ",
            "( ^ε^  ʖ)",
            " nom  nom  ",
            "  |___|   ",
        ],
        [
            " / \\  / \\ ",
            "( *ε* ʖ) ",
            " NOM NOM!  ",
            "  |___|   ",
        ],
        [
            " / \\  / \\ ",
            "( ^3^  ʖ)",
            "  chomp!   ",
            "  |___|   ",
        ],
    ],
    excited: [
        [
            " / \\  / \\ ",
            "(*≧▽≦  ʖ)",
            " !! WOOF!! ",
            " ╱|___|╲  ",
        ],
        [
            " / \\  / \\ ",
            "(ﾉ◕ヮ◕ʖ)ﾉ",
            "  ★ ★ ★   ",
            "  |___|   ",
        ],
    ],
    sleeping: [
        [
            " / \\  / \\ ",
            "( -.- ʖ) ",
            "  zzZ...   ",
            " [______]  ",
        ],
        [
            " / \\  / \\ ",
            "( -.-)z ʖ",
            "   ZZzz..  ",
            " [______]  ",
        ],
        [
            " / \\  / \\ ",
            "( -.- ʖ) ",
            "  ZZzzZ!   ",
            " [______]  ",
        ],
    ],
    content: [
        [
            " / \\  / \\ ",
            "( ´▽｀ ʖ)",
            "  ~ ~ ~    ",
            "  |___|   ",
        ],
    ],
    bored: [
        [
            " / \\  / \\ ",
            "( -_- ʖ) ",
            "   . . .   ",
            "  |___|   ",
        ],
        [
            " / \\  / \\ ",
            "( ¬_¬ ʖ) ",
            "  *yawn*   ",
            "  |___|   ",
        ],
    ],
    loving: [
        [
            " / \\  / \\ ",
            "( ♥ω♥  ʖ)",
            "  ♥ ♥ ♥   ",
            "  |___|   ",
        ],
        [
            " / \\  / \\ ",
            "(*♥ω♥* ʖ)",
            " ♥♥  ♥♥♥  ",
            "  |___|   ",
        ],
    ],
    grumpy: [
        [
            " / \\  / \\ ",
            "( >:< ʖ) ",
            " *GROWL!*  ",
            "  |___|   ",
        ],
        [
            " / \\  / \\ ",
            "( ò_ó ʖ) ",
            "  *WOOF!*  ",
            "   |___|   ",
        ],
    ],
};
// ─── BUNNY FRAMES ──────────────────────────────────────────────────────────────
const BUNNY_FRAMES = {
    happy: [
        [
            " (\\  /) ",
            " ( ^ω^) ",
            " (> ♥ <)",
            "  |___|  ",
        ],
        [
            " (\\  /) ",
            " ( ^▽^) ",
            " (> ♥ <)",
            "  |___|  ",
        ],
    ],
    hungry: [
        [
            " (\\  /) ",
            " ( >ω<) ",
            " (~ ~ ~) ",
            "  |___|  ",
        ],
        [
            " (\\  /) ",
            " ( ;ω;) ",
            " (. . .) ",
            "  |___|  ",
        ],
    ],
    starving: [
        [
            " (\\  /) ",
            " ( x_x) ",
            " *squeak* ",
            "  |___|  ",
        ],
        [
            " (\\  /) ",
            " ( ;_;) ",
            " *SQUEAK!*",
            "  |___|  ",
        ],
    ],
    eating: [
        [
            " (\\  /) ",
            " ( ^ε^) ",
            " munch~   ",
            "  |___|  ",
        ],
        [
            " (\\  /) ",
            " ( *ε*) ",
            " MUNCH!   ",
            "  |___|  ",
        ],
        [
            " (\\  /) ",
            " ( ^3^) ",
            " nibble~  ",
            "  |___|  ",
        ],
    ],
    excited: [
        [
            " (\\  /) ",
            "(*≧▽≦*) ",
            " ★ BOING! ",
            " |╱   ╲| ",
        ],
        [
            " (\\  /) ",
            "(ﾉ◕ヮ◕)ﾉ",
            " ★ ★ ★   ",
            "  |___|  ",
        ],
    ],
    sleeping: [
        [
            " (\\  /) ",
            " ( -.-) ",
            "  zzZ~   ",
            " [_____] ",
        ],
        [
            " (\\  /) ",
            " (-.-)z  ",
            "  ZZzz~  ",
            " [_____] ",
        ],
        [
            " (\\  /) ",
            " ( -.-) ",
            "  ZZzzZ  ",
            " [_____] ",
        ],
    ],
    content: [
        [
            " (\\  /) ",
            " ( ´▽`) ",
            "  ~ ~ ~  ",
            "  |___|  ",
        ],
    ],
    bored: [
        [
            " (\\  /) ",
            " ( -_-) ",
            "  . . .  ",
            "  |___|  ",
        ],
        [
            " (\\  /) ",
            " ( ¬_¬) ",
            " *yawn*  ",
            "  |___|  ",
        ],
    ],
    loving: [
        [
            " (\\  /) ",
            " ( ♥ω♥) ",
            " ♥ ♥ ♥  ",
            "  |___|  ",
        ],
        [
            " (\\  /) ",
            "(*♥ω♥*) ",
            " ♥♥ ♥♥♥ ",
            "  |___|  ",
        ],
    ],
    grumpy: [
        [
            " (\\  /) ",
            " ( >:<) ",
            " *thump!* ",
            "  |___|  ",
        ],
        [
            " (\\  /) ",
            " ( ò_ó) ",
            " *THUMP!* ",
            "  |___|  ",
        ],
    ],
};
// ─── FOX FRAMES ────────────────────────────────────────────────────────────────
const FOX_FRAMES = {
    happy: [
        [
            "  /\\ /\\  ",
            " (^ω^  >) ",
            "  \\ ♥ /   ",
            "  /|__|\\  ",
        ],
        [
            "  /\\ /\\  ",
            " (^▽^  >) ",
            "  \\ ♥ /   ",
            "  /|__|\\  ",
        ],
    ],
    hungry: [
        [
            "  /\\ /\\  ",
            " (>ω<  >) ",
            "  \\~~~/ ",
            "  /|__|\\  ",
        ],
        [
            "  /\\ /\\  ",
            " (;ω;  >) ",
            "   ...    ",
            "  /|__|\\  ",
        ],
    ],
    starving: [
        [
            "  /\\ /\\  ",
            " (x_x  >) ",
            " *yip yip* ",
            "  /|__|\\  ",
        ],
        [
            "  /\\ /\\  ",
            " (;_;  >) ",
            " *YIP!!!*  ",
            "   |__|   ",
        ],
    ],
    eating: [
        [
            "  /\\ /\\  ",
            " (^ε^  >) ",
            "  nom nom  ",
            "  /|__|\\  ",
        ],
        [
            "  /\\ /\\  ",
            " (*ε*  >) ",
            "  NOM NOM  ",
            "  /|__|\\  ",
        ],
        [
            "  /\\ /\\  ",
            " (^3^  >) ",
            "  chomp!   ",
            "  /|__|\\  ",
        ],
    ],
    excited: [
        [
            "  /\\ /\\  ",
            "(*≧▽≦  >)",
            " !! !! !!  ",
            " ╱|__|╲   ",
        ],
        [
            "  /\\ /\\  ",
            "(ﾉ◕ヮ◕>)ﾉ",
            "  ★ ★ ★   ",
            "  |╱__|╲|  ",
        ],
    ],
    sleeping: [
        [
            "  /\\ /\\  ",
            " (-.-  >) ",
            "   zzZ...  ",
            " [______]  ",
        ],
        [
            "  /\\ /\\  ",
            " (-.-)z>  ",
            "   ZZzz... ",
            " [______]  ",
        ],
        [
            "  /\\ /\\  ",
            " (-.-  >) ",
            "   ZZzzZ   ",
            " [______]  ",
        ],
    ],
    content: [
        [
            "  /\\ /\\  ",
            " (´▽｀  >)",
            "   ~ ~ ~   ",
            "  /|__|\\  ",
        ],
    ],
    bored: [
        [
            "  /\\ /\\  ",
            " (-_-  >) ",
            "   . . .   ",
            "  /|__|\\  ",
        ],
        [
            "  /\\ /\\  ",
            " (¬_¬  >) ",
            "   *yawn*  ",
            "  /|__|\\  ",
        ],
    ],
    loving: [
        [
            "  /\\ /\\  ",
            " (♥ω♥  >) ",
            "  ♥ ♥ ♥   ",
            "  /|__|\\  ",
        ],
        [
            "  /\\ /\\  ",
            "(*♥ω♥*  >)",
            " ♥♥  ♥♥♥  ",
            "  /|__|\\  ",
        ],
    ],
    grumpy: [
        [
            "  /\\ /\\  ",
            " (>:<  >) ",
            "  *BARK!*  ",
            "  /|__|\\  ",
        ],
        [
            "  /\\ /\\  ",
            " (ò_ó  >) ",
            "  *SNAP!*  ",
            "   |__|   ",
        ],
    ],
};
// ─── HAMSTER FRAMES ────────────────────────────────────────────────────────────
const HAMSTER_FRAMES = {
    happy: [
        [
            "  (◕‿◕) ",
            " (つ ♥ つ)",
            "   |___|  ",
        ],
        [
            "  (◕▽◕) ",
            " (つ ♥ つ)",
            "   |___|  ",
        ],
    ],
    hungry: [
        [
            "  (>ω<)  ",
            " (つ ~ つ)",
            "   |___|  ",
        ],
        [
            "  (;ω;)  ",
            " (つ . つ)",
            "   |___|  ",
        ],
    ],
    starving: [
        [
            "  (x_x)  ",
            " (つ ! つ)",
            "  *squee!* ",
        ],
        [
            "  (;_;)  ",
            " (つ !! つ)",
            " *SQUEE!!* ",
        ],
    ],
    eating: [
        [
            "  (^ε^)  ",
            " (つ nom つ)",
            "   |___|  ",
        ],
        [
            "  (*ε*)  ",
            " (つNOMつ)",
            "   |___|  ",
        ],
        [
            "  (^3^)  ",
            "(つ munch つ)",
            "   |___|  ",
        ],
    ],
    excited: [
        [
            " (*≧▽≦*)",
            "(ﾉつ ★ つ)ﾉ",
            " !! !! !!  ",
        ],
        [
            "(ﾉ◕ヮ◕)ﾉ ",
            "  ★ ★ ★   ",
            " (つ ★ つ)",
        ],
    ],
    sleeping: [
        [
            "  (-.-) ",
            "(つ zzZ つ)",
            " [______] ",
        ],
        [
            "  (-.-)z",
            "(つ ZZzつ)",
            " [______] ",
        ],
        [
            "  (-.-) ",
            "(つZZzzつ)",
            " [______] ",
        ],
    ],
    content: [
        [
            "  (´▽｀) ",
            " (つ ~ つ)",
            "   |___|  ",
        ],
    ],
    bored: [
        [
            "  (-_-)  ",
            " (つ . つ)",
            "   |___|  ",
        ],
        [
            "  (¬_¬)  ",
            "(つ*yawn*つ)",
            "   |___|  ",
        ],
    ],
    loving: [
        [
            "  (♥ω♥)  ",
            " (つ ♥ つ)",
            "  ♥ ♥ ♥  ",
        ],
        [
            " (*♥ω♥*) ",
            "(つ ♥♥ つ)",
            " ♥♥  ♥♥♥ ",
        ],
    ],
    grumpy: [
        [
            "  (>:<)  ",
            " (つ ! つ)",
            "  *squeak* ",
        ],
        [
            "  (ò_ó)  ",
            "(つ !! つ)",
            " *SQUEAK!* ",
        ],
    ],
};
const ALL_FRAMES = {
    cat: CAT_FRAMES,
    dog: DOG_FRAMES,
    bunny: BUNNY_FRAMES,
    fox: FOX_FRAMES,
    hamster: HAMSTER_FRAMES,
};
export function getPetFrame(species, mood, frameIndex) {
    const speciesFrames = ALL_FRAMES[species];
    const moodFrames = speciesFrames[mood];
    return moodFrames[frameIndex % moodFrames.length];
}
export function getMoodColor(mood) {
    const c = {
        happy: "#00FF87",
        hungry: "#FFA500",
        starving: "#FF4444",
        eating: "#FFD700",
        excited: "#FF69B4",
        sleeping: "#9B59B6",
        content: "#00BFFF",
        bored: "#808080",
        loving: "#FF1493",
        grumpy: "#FF6347",
    };
    return chalk.hex(c[mood]);
}
export function getMoodEmoji(mood) {
    const e = {
        happy: "😸",
        hungry: "😿",
        starving: "💀",
        eating: "😋",
        excited: "🤩",
        sleeping: "😴",
        content: "😺",
        bored: "🙄",
        loving: "🥰",
        grumpy: "😾",
    };
    return e[mood];
}
export function getSpeciesEmoji(species) {
    const e = {
        cat: "🐱",
        dog: "🐶",
        bunny: "🐰",
        fox: "🦊",
        hamster: "🐹",
    };
    return e[species];
}
export const SPINNERS = {
    dots: ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"],
    star: ["✶", "✸", "✹", "✺", "✹", "✷"],
    food: ["🍕", "🍔", "🌮", "🍜", "🍣", "🎂", "🍪", "🍩"],
    hearts: ["💛", "🧡", "❤️ ", "💜", "💙", "💚"],
    paw: ["🐾", "  ", "🐾", "  "],
};
export const EVENT_FOOD_MAP = {
    PushEvent: { emoji: "🍕", name: "Pizza Commit", cal: 10 },
    CreateEvent: { emoji: "🌱", name: "Sprout Branch", cal: 5 },
    PullRequestEvent: { emoji: "🍔", name: "Burger PR", cal: 15 },
    IssuesEvent: { emoji: "🍩", name: "Donut Issue", cal: 7 },
    WatchEvent: { emoji: "⭐", name: "Star Candy", cal: 3 },
    ForkEvent: { emoji: "🍴", name: "Fork Snack", cal: 6 },
    DeleteEvent: { emoji: "🗑️", name: "Trash Cracker", cal: 2 },
    ReleaseEvent: { emoji: "🎂", name: "Release Cake", cal: 20 },
    IssueCommentEvent: { emoji: "💬", name: "Comment Cookie", cal: 4 },
    PullRequestReviewEvent: { emoji: "🔍", name: "Review Candy", cal: 8 },
    MemberEvent: { emoji: "🤝", name: "Collab Biscuit", cal: 9 },
    PublicEvent: { emoji: "📢", name: "Public Pretzel", cal: 6 },
};
export function getLanguageColor(lang) {
    const colors = {
        TypeScript: "#3178C6",
        JavaScript: "#F7DF1E",
        Python: "#3572A5",
        Rust: "#DEA584",
        Go: "#00ADD8",
        Java: "#B07219",
        "C++": "#F34B7D",
        Ruby: "#CC342D",
        PHP: "#777BB4",
        Swift: "#FA7343",
        Kotlin: "#A97BFF",
        "C#": "#178600",
        Shell: "#89E051",
        HTML: "#E34C26",
        CSS: "#563D7C",
        Zig: "#F7A41D",
        Lua: "#000080",
        Haskell: "#5E5086",
        Elixir: "#6E4A7E",
        Dart: "#00B4AB",
    };
    if (!lang)
        return chalk.gray;
    return chalk.hex(colors[lang] || "#AAAAAA");
}
export function formatTimeAgo(dateStr) {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const s = Math.floor(diffMs / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    const d = Math.floor(h / 24);
    if (d > 0)
        return chalk.gray(`${d}d ago`);
    if (h > 0)
        return chalk.gray(`${h}h ago`);
    if (m > 0)
        return chalk.gray(`${m}m ago`);
    return chalk.greenBright(`${s}s ago`);
}
export function progressBar(val, max, width = 12, fill = "█", empty = "░") {
    const pct = Math.min(1, Math.max(0, val / max));
    const filled = Math.round(pct * width);
    return fill.repeat(filled) + empty.repeat(width - filled);
}
export function coloredBar(val, max, width = 12) {
    const bar = progressBar(val, max, width);
    const pct = val / max;
    if (pct > 0.7)
        return chalk.green(bar);
    if (pct > 0.4)
        return chalk.yellow(bar);
    return chalk.red(bar);
}
export function truncate(s, n) {
    return s.length <= n ? s : s.slice(0, n - 3) + "...";
}
