module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log(`\n🤖 ================================`);
    console.log(`✅ Bot online: ${client.user.tag}`);
    console.log(`📡 Servers: ${client.guilds.cache.size}`);
    console.log(`👥 Users: ${client.users.cache.size}`);
    console.log(`🤖 ================================\n`);
  }
};
