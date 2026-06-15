import {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  ActivityType,
  type Interaction,
  type ChatInputCommandInteraction,
  type ButtonInteraction,
} from "discord.js";
import { logger } from "../lib/logger.js";
import { getConfig, getCommand, setAlwaysOnline } from "./config.js";
import { handleQuizCommand, handleQuizButton } from "./quiz.js";

let _client: Client | null = null;
let _startTime: number = Date.now();

function buildCommands() {
  const config = getConfig();
  return config.commands
    .filter((c) => c.enabled)
    .map((cmd) => {
      const builder = new SlashCommandBuilder()
        .setName(cmd.name.toLowerCase())
        .setDescription(cmd.description);

      // Quiz command needs a "type" option with choices
      if (cmd.name === "quiz") {
        builder.addStringOption((option) =>
          option
            .setName("type")
            .setDescription("Choose quiz type")
            .setRequired(true)
            .addChoices({ name: "Quiz Song Anime (QSA)", value: "QSA" }),
        );
      }

      return builder.toJSON();
    });
}

async function registerCommands(token: string, clientId: string) {
  const rest = new REST().setToken(token);
  const commands = buildCommands();
  try {
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    logger.info({ count: commands.length }, "Slash commands registered");
  } catch (err) {
    logger.error({ err }, "Failed to register slash commands");
  }
}

function setPresence(client: Client) {
  const config = getConfig();
  if (config.alwaysOnline) {
    client.user?.setPresence({
      status: "online",
      activities: [{ name: "Geometry Dash", type: ActivityType.Playing }],
    });
  }
}

async function handleInteraction(interaction: Interaction) {
  // Handle quiz button clicks
  if (interaction.isButton()) {
    const btn = interaction as ButtonInteraction;
    if (btn.customId.startsWith("qsa_")) {
      await handleQuizButton(btn);
    }
    return;
  }

  if (!interaction.isChatInputCommand()) return;
  const cmd = interaction as ChatInputCommandInteraction;
  const name = cmd.commandName;

  // Find matching command config (case-insensitive)
  const config = getCommand(
    getConfig().commands.find(
      (c) => c.name.toLowerCase() === name.toLowerCase(),
    )?.name ?? name,
  );

  if (!config || !config.enabled) {
    await cmd.reply({
      content: "This command is currently disabled.",
      ephemeral: true,
    });
    return;
  }

  // Quiz command
  if (name === "quiz") {
    await handleQuizCommand(cmd);
    return;
  }

  // Help command — dynamically list all enabled commands
  if (name === "help") {
    const allCommands = getConfig().commands.filter((c) => c.enabled);
    const lines = allCommands.map(
      (c) => `\`/${c.name}\` — ${c.description}`,
    );
    await cmd.reply({
      content: `**GD BOT — Available Commands**\n\n${lines.join("\n")}`,
    });
    return;
  }

  // Always online toggle
  if (name === "always_online") {
    const current = getConfig().alwaysOnline;
    const newVal = !current;
    setAlwaysOnline(newVal);
    if (_client) setPresence(_client);
    await cmd.reply({
      content: newVal
        ? "✅ **Always Online mode enabled!** The bot will maintain an online presence at all times."
        : "⛔ **Always Online mode disabled.** The bot will use its default presence.",
    });
    return;
  }

  await cmd.reply({ content: config.response });
}

export function getClient(): Client | null {
  return _client;
}

export function getUptime(): number {
  return Math.floor((Date.now() - _startTime) / 1000);
}

export async function startBot(): Promise<void> {
  const token = process.env["DISCORD_TOKEN"];
  const clientId = process.env["DISCORD_CLIENT_ID"];

  if (!token || !clientId) {
    logger.warn("DISCORD_TOKEN or DISCORD_CLIENT_ID not set — bot not started");
    return;
  }

  // Only run the bot in production to avoid two instances conflicting
  if (process.env["NODE_ENV"] !== "production") {
    logger.info(
      "Skipping bot start in development mode (run deployed version to avoid dual-instance conflicts)",
    );
    return;
  }

  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
  });

  client.once("ready", async (c) => {
    logger.info({ tag: c.user.tag }, "Discord bot ready");
    _startTime = Date.now();
    setPresence(client);
    await registerCommands(token, clientId);
  });

  client.on("interactionCreate", (interaction) => {
    handleInteraction(interaction).catch((err) => {
      logger.error({ err }, "Interaction handler error");
    });
  });

  client.on("error", (err) => {
    logger.error({ err }, "Discord client error");
  });

  await client.login(token);
  _client = client;
}
