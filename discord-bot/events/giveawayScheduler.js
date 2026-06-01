const { getAllActiveGiveaways, endGiveaway } = require('../utils/store');
const { buildGiveawayEmbed } = require('../utils/embeds');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    // Kiểm tra giveaway mỗi 10 giây
    setInterval(async () => {
      const active = getAllActiveGiveaways();
      const now = Date.now();

      for (const [messageId, ga] of active) {
        if (now < ga.endsAt) continue;

        // Kết thúc giveaway
        endGiveaway(messageId);

        try {
          const channel = await client.channels.fetch(ga.channelId);
          const message = await channel.messages.fetch(messageId);

          let resultText;
          if (ga.entries.length === 0) {
            resultText = '😢 Không có ai tham gia giveaway này.';
          } else {
            // Chọn người thắng ngẫu nhiên
            const shuffled = [...ga.entries].sort(() => Math.random() - 0.5);
            const winners = shuffled.slice(0, Math.min(ga.winners, shuffled.length));
            resultText = `🎊 Chúc mừng người thắng: ${winners.map(id => `<@${id}>`).join(', ')}!`;

            await channel.send({
              content: `🎉 Giveaway **${ga.prize}** đã kết thúc!\n${resultText}`,
            });
          }

          const endEmbed = new EmbedBuilder()
            .setTitle('🎉 GIVEAWAY KẾT THÚC 🎉')
            .setDescription(
              `**Phần thưởng:** ${ga.prize}\n` +
              `**Tổ chức bởi:** <@${ga.hostId}>\n\n` +
              resultText
            )
            .setColor(0x95A5A6)
            .setFooter({ text: 'Giveaway đã kết thúc' })
            .setTimestamp();

          const disabledRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId(`giveaway_ended`)
              .setLabel(`🎉 Đã kết thúc (${ga.entries.length} tham gia)`)
              .setStyle(ButtonStyle.Secondary)
              .setDisabled(true)
          );

          await message.edit({ embeds: [endEmbed], components: [disabledRow] });
        } catch (e) {
          console.error('Lỗi kết thúc giveaway:', e.message);
        }
      }
    }, 10_000);
  }
};
