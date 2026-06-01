const { joinGiveaway, getGiveaway } = require('./store');
const { buildGiveawayEmbed } = require('./embeds');

async function handleButton(interaction, client) {
  const [action, ...args] = interaction.customId.split(':');

  // --- GIVEAWAY JOIN ---
  if (action === 'giveaway_join') {
    const messageId = args[0];
    const result = joinGiveaway(messageId, interaction.user.id);

    if (result === 'already') {
      return interaction.reply({ content: '⚠️ Bạn đã tham gia giveaway này rồi!', ephemeral: true });
    }
    if (!result) {
      return interaction.reply({ content: '❌ Giveaway này đã kết thúc!', ephemeral: true });
    }

    const ga = getGiveaway(messageId);
    const embed = buildGiveawayEmbed(ga);
    const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`giveaway_join:${messageId}`)
        .setLabel(`🎉 Tham gia (${ga.entries.length})`)
        .setStyle(ButtonStyle.Success)
    );
    await interaction.message.edit({ embeds: [embed], components: [row] });
    return interaction.reply({ content: '✅ Bạn đã tham gia giveaway thành công!', ephemeral: true });
  }

  // --- TICKET CLOSE ---
  if (action === 'ticket_close') {
    const { getTicket, closeTicket } = require('./store');
    const ticket = getTicket(interaction.channel.id);
    if (!ticket) return interaction.reply({ content: '❌ Không tìm thấy ticket này.', ephemeral: true });

    await interaction.reply({ content: '🔒 Ticket sẽ bị đóng trong 5 giây...' });
    setTimeout(async () => {
      try {
        closeTicket(interaction.channel.id);
        await interaction.channel.delete('Ticket đã được đóng');
      } catch (e) { console.error('Lỗi đóng ticket:', e); }
    }, 5000);
  }
}

module.exports = { handleButton };
