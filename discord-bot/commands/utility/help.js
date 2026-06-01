const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('📚 Xem danh sách lệnh của bot'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle('🤖 Bot Commands')
      .setDescription('Danh sách tất cả lệnh có sẵn')
      .addFields(
        {
          name: '🎉 Giveaway',
          value: '`/giveaway start` - Tạo giveaway mới\n*(Bot tự động chọn người thắng khi hết giờ)*',
        },
        {
          name: '🎲 Trò Chơi',
          value: [
            '`/fish cast` - Câu cá kiếm xu 🎣',
            '`/fish balance` - Xem số xu',
            '`/dice` - Lắc xí ngầu 🎲',
            '`/dice bet:[xu] guess:[2-12]` - Cược xu',
          ].join('\n'),
        },
        {
          name: '💕 Vui Vẻ',
          value: '`/ship @user1 @user2` - Ship đôi bạn 💕',
        },
        {
          name: '🎫 Ticket',
          value: '`/ticket [reason]` - Tạo ticket hỗ trợ\n*(Tạo channel riêng tư cho bạn và staff)*',
        },
        {
          name: '⏰ Tiện Ích',
          value: [
            '`/countdown [duration] [event]` - Đếm ngược sự kiện',
            '`/dm @user [message]` - Gửi DM riêng tư *(cần quyền Mod)*',
          ].join('\n'),
        }
      )
      .setColor(0x5865F2)
      .setFooter({ text: `Bot by ${interaction.guild.name} • Gõ /[lệnh] để dùng` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
