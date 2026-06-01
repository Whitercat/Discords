const { Client, GatewayIntentBits, Collection, REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
  ],
});

client.commands = new Collection();

// Load commands từ tất cả thư mục con
const commandFolders = ['fun', 'games', 'utility'];
const allCommands = [];

for (const folder of commandFolders) {
  const folderPath = path.join(__dirname, 'commands', folder);
  const commandFiles = fs.readdirSync(folderPath).filter(f => f.endsWith('.js'));
  for (const file of commandFiles) {
    const command = require(path.join(folderPath, file));
    if (command.data && command.execute) {
      client.commands.set(command.data.name, command);
      allCommands.push(command.data.toJSON());
    }
  }
}

// Load events
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'));
for (const file of eventFiles) {
  const event = require(path.join(eventsPath, file));
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
}

// Register slash commands
client.once('ready', async () => {
  console.log(`✅ Bot đã online: ${client.user.tag}`);
  client.user.setActivity('🎮 /help | Made with ❤️', { type: 0 });

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  try {
    console.log('⏳ Đang đăng ký slash commands...');
    await rest.put(
      Routes.applicationCommands(client.user.id),
      { body: allCommands }
    );
    console.log(`✅ Đã đăng ký ${allCommands.length} slash commands!`);
  } catch (err) {
    console.error('❌ Lỗi đăng ký commands:', err);
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand() && !interaction.isButton() && !interaction.isModalSubmit()) return;

  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;
    try {
      await command.execute(interaction, client);
    } catch (err) {
      console.error(`Lỗi lệnh ${interaction.commandName}:`, err);
      const msg = { content: '❌ Có lỗi xảy ra khi thực hiện lệnh này!', ephemeral: true };
      if (interaction.replied || interaction.deferred) await interaction.followUp(msg);
      else await interaction.reply(msg);
    }
  }

  if (interaction.isButton()) {
    const { handleButton } = require('./utils/buttonHandler');
    await handleButton(interaction, client);
  }
});

client.login(process.env.DISCORD_TOKEN);
