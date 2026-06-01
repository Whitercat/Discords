const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dm')
    .setDescription('📨 Gửi tin nhắn riêng tư')
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('Người nhận tin nhắn')
        .setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('message')
        .setDescription('Nội dung tin nhắn')
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const message = interaction.options.getString('message');

    if (target.bot) {
      return interaction.reply({ content: '❌ Không thể gửi DM cho bot!', ephemeral: true });
    }
    if (target.id === interaction.user.id) {
      return interaction.reply({ content: '❌ Bạn không thể DM chính mình!', ephemeral: true });
    }

    const dmEmbed = new EmbedBuilder()
      .setTitle('📨 Tin Nhắn Từ Server')
      .setDescription(message)
      .addFields({ name: 'Server', value: interaction.guild.name, inline: true })
      .setColor(0x9B59B6)
      .setFooter({ text: `Gửi bởi ${interaction.user.tag} từ ${interaction.guild.name}` })
      .setTimestamp();

    try {
      await target.send({ embeds: [dmEmbed] });
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setDescription(`✅ Đã gửi DM thành công đến **${target.tag}**!`)
          .setColor(0x2ECC71)
        ],
        ephemeral: true
      });
    } catch (e) {
      await interaction.reply({
        content: `❌ Không thể gửi DM đến **${target.tag}**. Họ có thể đã tắt DM từ server.`,
        ephemeral: true
      });
    }
  }
};
