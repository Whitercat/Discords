const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const ms = require('ms');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('countdown')
    .setDescription('⏰ Tạo đếm ngược')
    .addStringOption(opt =>
      opt.setName('duration')
        .setDescription('Thời gian đếm ngược (vd: 5m, 1h, 2d)')
        .setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('event')
        .setDescription('Tên sự kiện')
        .setRequired(false)
    ),

  async execute(interaction) {
    const durationStr = interaction.options.getString('duration');
    const eventName = interaction.options.getString('event') || 'Sự kiện';

    const duration = ms(durationStr);
    if (!duration || duration < 5000) {
      return interaction.reply({ content: '❌ Thời gian không hợp lệ! Ví dụ: `5m`, `1h`, `2d`', ephemeral: true });
    }
    if (duration > ms('30d')) {
      return interaction.reply({ content: '❌ Thời gian tối đa là 30 ngày!', ephemeral: true });
    }

    const endsAt = Math.floor((Date.now() + duration) / 1000);

    const embed = new EmbedBuilder()
      .setTitle(`⏰ Đếm Ngược: ${eventName}`)
      .setDescription(
        `**Kết thúc lúc:** <t:${endsAt}:F>\n` +
        `**Còn lại:** <t:${endsAt}:R>\n\n` +
        `📅 Sự kiện **${eventName}** sẽ bắt đầu vào <t:${endsAt}:f>`
      )
      .setColor(0xE74C3C)
      .setFooter({ text: `Tạo bởi ${interaction.user.tag}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    // Nhắc nhở khi còn 5 phút (nếu duration > 10 phút)
    if (duration > ms('10m')) {
      const reminderDelay = duration - ms('5m');
      setTimeout(async () => {
        try {
          const reminderEmbed = new EmbedBuilder()
            .setTitle(`⚠️ Nhắc Nhở: ${eventName}`)
            .setDescription(`**${eventName}** sẽ bắt đầu sau **5 phút** nữa!\n<t:${endsAt}:R>`)
            .setColor(0xF39C12)
            .setTimestamp();
          await interaction.channel.send({ content: '@here', embeds: [reminderEmbed] });
        } catch (e) { /* channel có thể đã bị xóa */ }
      }, reminderDelay);
    }

    // Thông báo kết thúc
    setTimeout(async () => {
      try {
        const doneEmbed = new EmbedBuilder()
          .setTitle(`🎉 ${eventName} Đã Bắt Đầu!`)
          .setDescription(`**${eventName}** đã bắt đầu rồi! Mọi người ơi!`)
          .setColor(0x2ECC71)
          .setTimestamp();
        await interaction.channel.send({ content: '@here', embeds: [doneEmbed] });
      } catch (e) { /* channel có thể đã bị xóa */ }
    }, duration);
  }
};
