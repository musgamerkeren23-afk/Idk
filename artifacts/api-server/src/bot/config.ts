import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.resolve(__dirname, "../../bot-config.json");

export interface CommandConfig {
  name: string;
  description: string;
  response: string;
  enabled: boolean;
  category: string;
}

export interface BotConfig {
  alwaysOnline: boolean;
  commands: CommandConfig[];
}

const DEFAULT_CONFIG: BotConfig = {
  alwaysOnline: false,
  commands: [
    {
      name: "Info_ver_GDapkorPc",
      description: "Get info about the current Geometry Dash APK/PC version",
      response:
        "**Geometry Dash Version Info**\n\nCurrent GD APK version: **2.2074**\nCurrent GD PC version: **2.2074**\n\nStay tuned for updates!",
      enabled: true,
      category: "info",
    },
    {
      name: "Apk_download",
      description: "Download the latest Geometry Dash APK",
      response:
        "**Geometry Dash APK - Latest Version (2.2081)**\n\nDownload here:\nhttps://www.mediafire.com/file/o9rk5i69nmu0nci/Geometry+Dash_2.2081.apk/file?dkey=bn1qarl0g2z&r=1837\n\n> Always download from trusted sources!",
      enabled: true,
      category: "download",
    },
    {
      name: "geode_web",
      description: "Get the link to the Geode mod loader website",
      response:
        "**Geode Mod Loader**\n\nThe official Geode website:\nhttps://geode-sdk.org/\n\nGeode is the modding framework for Geometry Dash. Find mods, install them, and manage your GD experience!",
      enabled: true,
      category: "info",
    },
    {
      name: "Mod_download",
      description: "Download Geometry Dash mods",
      response:
        "**Geometry Dash Mods**\n\nFind and download GD mods from:\nhttps://geode-sdk.org/mods/\n\nUse the Geode mod loader to easily install and manage mods!",
      enabled: true,
      category: "download",
    },
    {
      name: "safety_GD",
      description: "Get server safety tips for Geometry Dash",
      response:
        "**GD Server Safety Tips**\n\n🛡️ **Stay Safe in GD Servers:**\n• Only download APKs from trusted sources\n• Never share your account credentials\n• Report suspicious users to moderators\n• Use strong passwords for your GD account\n• Avoid clicking unknown links shared in chat\n• Verify mods come from the official Geode index\n\nStay safe, and happy dashing! 🎮",
      enabled: true,
      category: "safety",
    },
    {
      name: "ToS_GD",
      description: "View Geometry Dash Terms of Service",
      response:
        "**Geometry Dash Terms of Service**\n\nRead the official GD / RobTop Terms of Service:\nhttps://store.steampowered.com/eula/322170_eula_0\n\nBy playing Geometry Dash you agree to RobTop Games' terms. Please play fair and respect the community!",
      enabled: true,
      category: "info",
    },
    {
      name: "always_online",
      description: "Toggle the bot's always-online presence mode",
      response:
        "✅ **Always Online mode toggled!**\nThe bot will maintain an online presence at all times.",
      enabled: true,
      category: "admin",
    },
    {
      name: "help",
      description: "Show all available GD BOT commands",
      response: "",
      enabled: true,
      category: "info",
    },
    {
      name: "quiz",
      description: "Start an anime song quiz",
      response: "",
      enabled: true,
      category: "fun",
    },
  ],
};

function loadConfig(): BotConfig {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const raw = fs.readFileSync(CONFIG_PATH, "utf-8");
      return JSON.parse(raw) as BotConfig;
    }
  } catch {
    // fallback to default
  }
  return DEFAULT_CONFIG;
}

function saveConfig(config: BotConfig): void {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), "utf-8");
}

let _config: BotConfig = loadConfig();

export function getConfig(): BotConfig {
  return _config;
}

export function getCommand(name: string): CommandConfig | undefined {
  return _config.commands.find((c) => c.name === name);
}

export function updateCommand(
  name: string,
  update: Partial<Pick<CommandConfig, "response" | "enabled">>,
): CommandConfig | null {
  const idx = _config.commands.findIndex((c) => c.name === name);
  if (idx === -1) return null;
  _config.commands[idx] = { ..._config.commands[idx], ...update };
  saveConfig(_config);
  return _config.commands[idx];
}

export function setAlwaysOnline(value: boolean): void {
  _config.alwaysOnline = value;
  saveConfig(_config);
}
