const {
  SlashCommandBuilder, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits
} = require('discord.js');
const { createTicket, getTicket } = require('../../utils/store');
const { buildTicketEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('🎫 Tạo ticket hỗ trợ')
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Lý do tạo ticket')
        .setRequired(false)
    ),

  async execute(interaction) {
    const reason = interaction.options.getString('reason') || 'Không có lý do';
    const guild = interaction.guild;

    // Kiểm tra user đã có ticket chưa
    const existingTicket = [...interaction.guild.channels.cache.values()].find(
      ch => ch.name === `ticket-${interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, '')}`
    );
    if (existingTicket) {
      return interaction.reply({
        content: `❌ Bạn đã có ticket đang mở: ${existingTicket}\nVui lòng đóng ticket cũ trước!`,
        ephemeral: true
      });
    }

    await interaction.deferReply({ ephemeral: true });

    // Tạo channel ticket
    const channelName = `ticket-${interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20)}`;

    const overwrites = [
      {
        id: guild.id,
        deny: [PermissionFlagsBits.ViewChannel],
      },
      {
        id: interaction.user.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
      },
      {
        id: interaction.client.user.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels],
      },
    ];

    // Thêm support role nếu có
    if (process.env.SUPPORT_ROLE_ID) {
      overwrites.push({
        id: process.env.SUPPORT_ROLE_ID,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
      });
    }

    const ticketChannel = await guild.channels.create({
      name: channelName,
      type: ChannelType.GuildText,
      permissionOverwrites: overwrites,
      topic: `Ticket của ${interaction.user.tag} | Lý do: ${reason}`,
    });

    createTicket(ticketChannel.id, {
      userId: interaction.user.id,
      reason,
      guildId: guild.id,
    });

    const embed = buildTicketEmbed(interaction.user, reason);
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('ticket_close')
        .setLabel('🔒 Đóng Ticket')
        .setStyle(ButtonStyle.Danger)
    );

    await ticketChannel.send({
      content: `<@${interaction.user.id}>${process.env.SUPPORT_ROLE_ID ? ` <@&${process.env.SUPPORT_ROLE_ID}>` : ''}`,
      embeds: [embed],
      components: [row]
    });

    // Log ticket nếu có log channel
    if (process.env.TICKET_LOG_CHANNEL) {
      try {
        const logChannel = await guild.channels.fetch(process.env.TICKET_LOG_CHANNEL);
        await logChannel.send({
          embeds: [new EmbedBuilder()
            .setTitle('📋 Ticket Mới')
            .setDescription(`**User:** <@${interaction.user.id}>\n**Channel:** ${ticketChannel}\n**Lý do:** ${reason}`)
            .setColor(0x3498DB)
            .setTimestamp()
          ]
        });
      } catch (e) { /* log channel không tồn tại */ }
    }

    await interaction.editReply({ content: `✅ Ticket đã được tạo: ${ticketChannel}` });
  }
};
