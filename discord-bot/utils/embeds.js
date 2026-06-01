const { EmbedBuilder } = require('discord.js');

function buildGiveawayEmbed(ga) {
  const endsAt = Math.floor(ga.endsAt / 1000);
  return new EmbedBuilder()
    .setTitle('🎉 GIVEAWAY 🎉')
    .setDescription(
      `**Phần thưởng:** ${ga.prize}\n` +
      `**Số người thắng:** ${ga.winners}\n` +
      `**Kết thúc:** <t:${endsAt}:R> (<t:${endsAt}:f>)\n` +
      `**Tổ chức bởi:** <@${ga.hostId}>\n\n` +
      `👇 Nhấn nút bên dưới để tham gia!\n` +
      `**Số lượt tham gia:** ${ga.entries.length}`
    )
    .setColor(0xF1C40F)
    .setFooter({ text: `🎁 Giveaway • Kết thúc lúc` })
    .setTimestamp(ga.endsAt);
}

function buildTicketEmbed(user, reason) {
  return new EmbedBuilder()
    .setTitle('🎫 Ticket Hỗ Trợ')
    .setDescription(
      `Xin chào <@${user.id}>!\n\n` +
      `Ticket của bạn đã được tạo thành công.\n` +
      `**Lý do:** ${reason || 'Không có lý do'}\n\n` +
      `Vui lòng mô tả vấn đề của bạn và đội ngũ hỗ trợ sẽ sớm liên hệ.\n` +
      `Nhấn nút **Đóng Ticket** khi vấn đề đã được giải quyết.`
    )
    .setColor(0x2ECC71)
    .setFooter({ text: `Ticket tạo bởi ${user.tag}` })
    .setTimestamp();
}

module.exports = { buildGiveawayEmbed, buildTicketEmbed };
