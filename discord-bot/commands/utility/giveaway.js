const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const { createGiveaway } = require('../../utils/store');
const { buildGiveawayEmbed } = require('../../utils/embeds');
const ms = require('ms');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('🎉 Quản lý giveaway')
    .addSubcommand(sub =>
      sub.setName('start')
        .setDescription('Bắt đầu một giveaway mới')
        .addStringOption(opt => opt.setName('prize').setDescription('Phần thưởng').setRequired(true))
        .addStringOption(opt => opt.setName('duration').setDescription('Thời gian (vd: 1h, 30m, 1d)').setRequired(true))
        .addIntegerOption(opt => opt.setName('winners').setDescription('Số người thắng').setRequired(false).setMinValue(1).setMaxValue(20))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'start') {
      const prize = interaction.options.getString('prize');
      const durationStr = interaction.options.getString('duration');
      const winnersCount = interaction.options.getInteger('winners') ?? 1;

      const duration = ms(durationStr);
      if (!duration || duration < 10_000) {
        return interaction.reply({ content: '❌ Thời gian không hợp lệ! Ví dụ: `30m`, `1h`, `2d`', ephemeral: true });
      }
      if (duration > ms('30d')) {
        return interaction.reply({ content: '❌ Thời gian tối đa là 30 ngày!', ephemeral: true });
      }

      const endsAt = Date.now() + duration;
      const gaData = {
        prize,
        winners: winnersCount,
        endsAt,
        hostId: interaction.user.id,
        channelId: interaction.channel.id,
        entries: [],
      };

      // Gửi embed trước để lấy messageId
      await interaction.deferReply({ ephemeral: true });
      const embed = buildGiveawayEmbed({ ...gaData, entries: [] });
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`giveaway_join:PLACEHOLDER`)
          .setLabel('🎉 Tham gia (0)')
          .setStyle(ButtonStyle.Success)
      );

      const msg = await interaction.channel.send({ embeds: [embed], components: [row] });

      // Cập nhật customId với messageId thật
      const realRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`giveaway_join:${msg.id}`)
          .setLabel('🎉 Tham gia (0)')
          .setStyle(ButtonStyle.Success)
      );
      await msg.edit({ components: [realRow] });

      createGiveaway(msg.id, gaData);
      await interaction.editReply({ content: `✅ Giveaway đã được tạo! [Xem tại đây](${msg.url})` });
    }
  }
};
