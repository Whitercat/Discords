const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

function getShipEmoji(score) {
  if (score < 10) return '💀';
  if (score < 25) return '😬';
  if (score < 40) return '😐';
  if (score < 55) return '🙂';
  if (score < 70) return '😊';
  if (score < 85) return '💕';
  if (score < 95) return '❤️';
  return '💞';
}

function getShipMessage(score) {
  if (score < 10) return 'Không có cơ hội nào cả... 💀';
  if (score < 25) return 'Họ chỉ là bạn bè thôi... hoặc thù địch 😅';
  if (score < 40) return 'Có chút tia lửa nhưng chưa đủ 🌟';
  if (score < 55) return 'Tạm được, có thể thử xem sao 🤷';
  if (score < 70) return 'Khá hợp nhau đó! Tiến lên đi 😏';
  if (score < 85) return 'Mối tình đẹp đây! ❤️';
  if (score < 95) return 'Một cặp hoàn hảo! 💑';
  return '👑 ĐỊNH MỆNH! Cặp đôi hoàn hảo nhất! 💞';
}

function buildProgressBar(score) {
  const filled = Math.round(score / 10);
  const empty = 10 - filled;
  return '█'.repeat(filled) + '░'.repeat(empty);
}

// Tạo số giả lập nhất quán dựa trên ID của 2 người
function getShipScore(id1, id2) {
  const combined = (BigInt(id1) + BigInt(id2)).toString();
  let hash = 0;
  for (const char of combined) {
    hash = (hash * 31 + parseInt(char)) % 100;
  }
  return hash;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ship')
    .setDescription('💕 Ship hai người với nhau')
    .addUserOption(opt => opt.setName('user1').setDescription('Người thứ nhất').setRequired(true))
    .addUserOption(opt => opt.setName('user2').setDescription('Người thứ hai (bỏ trống = bạn)').setRequired(false)),

  async execute(interaction) {
    const user1 = interaction.options.getUser('user1');
    const user2 = interaction.options.getUser('user2') || interaction.user;

    if (user1.id === user2.id) {
      return interaction.reply({
        embeds: [new EmbedBuilder()
          .setDescription('❌ Không thể ship một người với chính họ!')
          .setColor(0xE74C3C)
        ],
        ephemeral: true
      });
    }

    const score = getShipScore(user1.id, user2.id);
    const emoji = getShipEmoji(score);
    const message = getShipMessage(score);
    const bar = buildProgressBar(score);

    // Tạo tên ship
    const name1 = user1.username.slice(0, Math.ceil(user1.username.length / 2));
    const name2 = user2.username.slice(Math.floor(user2.username.length / 2));
    const shipName = name1 + name2;

    const embed = new EmbedBuilder()
      .setTitle(`💕 Ship Meter`)
      .setDescription(
        `${emoji} **${user1.username}** × **${user2.username}** ${emoji}\n\n` +
        `**Tên ship:** \`${shipName}\`\n\n` +
        `\`${bar}\` **${score}%**\n\n` +
        `💬 *${message}*`
      )
      .setColor(score >= 70 ? 0xFF69B4 : score >= 40 ? 0xF39C12 : 0x95A5A6)
      .setThumbnail(user1.displayAvatarURL())
      .setFooter({ text: `Ship bởi ${interaction.user.tag}` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
