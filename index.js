require("dotenv").config();

const express = require("express");
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder
} = require("discord.js");

const app = express();

let currentEvent = {
  spawn: false,
  eventId: ""
};

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName("liveevent")
    .setDescription("Spawn a live event in Unity")
    .addStringOption(option =>
      option
        .setName("eventid")
        .setDescription("Example: breach_001")
        .setRequired(true)
    )
].map(command => command.toJSON());

async function registerCommands() {
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

  await rest.put(
    Routes.applicationGuildCommands(
      process.env.CLIENT_ID,
      process.env.GUILD_ID
    ),
    { body: commands }
  );

  console.log("Slash command registered.");
}

client.once("ready", () => {
  console.log(`Bot online as ${client.user.tag}`);
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== "liveevent") return;

  if (!interaction.member.roles.cache.has(process.env.ADMIN_ROLE_ID)) {
    await interaction.reply({
      content: "No permission.",
      ephemeral: true
    });
    return;
  }

  const eventId = interaction.options.getString("eventid");

  currentEvent = {
    spawn: true,
    eventId: eventId
  };

  await interaction.reply(`Live event queued: ${eventId}`);
});

app.get("/liveevent", (req, res) => {
  res.json(currentEvent);
  currentEvent.spawn = false;
});

app.get("/", (req, res) => {
  res.send("Bot is online.");
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Web server running.");
});

registerCommands();
client.login(process.env.DISCORD_TOKEN);