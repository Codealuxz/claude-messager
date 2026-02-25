const express = require("express");
const { Client, GatewayIntentBits, EmbedBuilder } = require("discord.js");
require("dotenv").config();

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  if (req.path === "/health") return next();
  const secret = req.headers["x-api-secret"];
  if (secret !== process.env.API_SECRET) return res.status(401).json({ error: "Unauthorized" });
  next();
});

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const COLORS = {
  info: 0x3498db,
  error: 0xed4245,
  success: 0x57f287,
  warning: 0xfee75c,
};

let botReady = false;

client.once("ready", () => {
  console.log(`Bot connecte: ${client.user.tag}`);
  botReady = true;
});

// POST /send - Envoyer un message sans attendre de reponse
app.post("/send", async (req, res) => {
  if (!botReady) return res.status(503).json({ error: "Bot pas encore pret" });

  const { title, description, color = "info", ping = false, fields } = req.body;

  try {
    const channel = await client.channels.fetch(process.env.CHANNEL_ID);
    const embed = new EmbedBuilder()
      .setTitle(title || "Notification")
      .setDescription(description || "")
      .setColor(COLORS[color] || COLORS.info)
      .setTimestamp();

    if (fields && Array.isArray(fields)) {
      fields.forEach((f) => embed.addFields({ name: f.name, value: f.value, inline: f.inline || false }));
    }

    const content = ping ? `<@${process.env.USER_ID}>` : "";
    await channel.send({ content, embeds: [embed] });

    res.json({ status: "sent" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /ask - Envoyer un message et attendre une reponse
app.post("/ask", async (req, res) => {
  if (!botReady) return res.status(503).json({ error: "Bot pas encore pret" });

  const { title, description, color = "warning", fields, timeout = 300000 } = req.body;

  try {
    const channel = await client.channels.fetch(process.env.CHANNEL_ID);
    const embed = new EmbedBuilder()
      .setTitle(title || "Question")
      .setDescription(description || "")
      .setColor(COLORS[color] || COLORS.warning)
      .setFooter({ text: "Reponds dans ce salon pour que Claude recoive ta reponse" })
      .setTimestamp();

    if (fields && Array.isArray(fields)) {
      fields.forEach((f) => embed.addFields({ name: f.name, value: f.value, inline: f.inline || false }));
    }

    await channel.send({ content: `<@${process.env.USER_ID}>`, embeds: [embed] });

    const filter = (m) => m.author.id === process.env.USER_ID;
    const collected = await channel.awaitMessages({ filter, max: 1, time: timeout });

    if (collected.size === 0) {
      return res.json({ status: "timeout", response: null });
    }

    const reply = collected.first().content;
    res.json({ status: "replied", response: reply });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /health - Verifier que le bot tourne
app.get("/health", (req, res) => {
  res.json({ status: botReady ? "ok" : "starting", bot: client.user?.tag || null });
});

client.login(process.env.DISCORD_TOKEN);

app.listen(process.env.PORT || 3847, () => {
  console.log(`API en ecoute sur le port ${process.env.PORT || 3847}`);
});
