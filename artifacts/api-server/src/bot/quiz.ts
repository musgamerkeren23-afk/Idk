import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  type ButtonInteraction,
  type ChatInputCommandInteraction,
  type MessageActionRowComponentBuilder,
} from "discord.js";

const QSA_LYRICS = [
  "Bokura no jikan",
  "Toozakaru ano manabiya",
  "Taisetsuna tomo",
  "Jinsei no shi",
  "Zenbu soko ni atta",
  "Wakare no jikan",
  "Bokutachi wa sotsugyou suru",
  "Anata ni okuru",
  "Kansha no kawari ni",
  "Tabidachi no uta",
];

const CORRECT_ANSWER = "Assassination Classroom";

const WRONG_ANSWERS_POOL = [
  "Naruto",
  "My Hero Academia",
  "Attack on Titan",
  "One Piece",
  "Demon Slayer",
  "Death Note",
  "Fairy Tail",
  "Sword Art Online",
];

const MAX_LEVELS = 2;

function pickRandom<T>(arr: T[], count: number): T[] {
  const pool = [...arr];
  const result: T[] = [];
  while (result.length < count && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    result.push(...pool.splice(idx, 1));
  }
  return result;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

function buildQuizRow(
  level: number,
): ActionRowBuilder<MessageActionRowComponentBuilder> {
  const wrongChoices = pickRandom(WRONG_ANSWERS_POOL, 3);

  const options = shuffle([
    { label: CORRECT_ANSWER, id: `qsa_c_${level}` },
    { label: wrongChoices[0] as string, id: `qsa_w_${level}_0` },
    { label: wrongChoices[1] as string, id: `qsa_w_${level}_1` },
    { label: wrongChoices[2] as string, id: `qsa_w_${level}_2` },
  ]);

  return new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
    options.map((opt) =>
      new ButtonBuilder()
        .setCustomId(opt.id)
        .setLabel(opt.label)
        .setStyle(ButtonStyle.Secondary),
    ),
  );
}

export async function handleQuizCommand(
  interaction: ChatInputCommandInteraction,
): Promise<void> {
  const type = interaction.options.getString("type", true);
  if (type !== "QSA") {
    await interaction.reply({ content: "Unknown quiz type.", ephemeral: true });
    return;
  }

  const lyric = pickRandom(QSA_LYRICS, 1)[0] as string;
  const row = buildQuizRow(1);

  await interaction.reply({
    content: [
      `🎵 **Quiz Song Anime — Level 1 / ${MAX_LEVELS}**`,
      ``,
      `Which anime does this lyric come from?`,
      ``,
      `> *"${lyric}"*`,
      ``,
      `Choose the correct anime below:`,
    ].join("\n"),
    components: [row],
  });
}

export async function handleQuizButton(
  interaction: ButtonInteraction,
): Promise<void> {
  const id = interaction.customId;
  if (!id.startsWith("qsa_")) return;

  const isCorrect = id.startsWith("qsa_c_");
  const levelMatch = id.match(/qsa_[cw]_(\d+)/);
  const currentLevel = levelMatch ? parseInt(levelMatch[1] as string, 10) : 1;

  if (!isCorrect) {
    await interaction.update({
      content: [
        `❌ **Wrong answer!**`,
        ``,
        `The correct answer was **${CORRECT_ANSWER}**.`,
        ``,
        `Use \`/quiz\` to try again!`,
      ].join("\n"),
      components: [],
    });
    return;
  }

  if (currentLevel >= MAX_LEVELS) {
    await interaction.update({
      content: [
        `🎉 **Quiz Complete! Perfect Score!**`,
        ``,
        `You correctly identified all ${MAX_LEVELS} songs as **${CORRECT_ANSWER}**!`,
        ``,
        `You're a true Assassination Classroom fan! 🎓`,
        ``,
        `Use \`/quiz\` to play again!`,
      ].join("\n"),
      components: [],
    });
    return;
  }

  const nextLevel = currentLevel + 1;
  const lyric = pickRandom(QSA_LYRICS, 1)[0] as string;
  const row = buildQuizRow(nextLevel);

  await interaction.update({
    content: [
      `✅ **Correct!** Level ${currentLevel} cleared!`,
      ``,
      `🎵 **Quiz Song Anime — Level ${nextLevel} / ${MAX_LEVELS}**`,
      ``,
      `Which anime does this lyric come from?`,
      ``,
      `> *"${lyric}"*`,
      ``,
      `Choose the correct anime below:`,
    ].join("\n"),
    components: [row],
  });
}
