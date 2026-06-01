const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { startFishing, isFishing, stopFishing, addCoins, getCoins } = require('../../utils/store');

const FISH_TABLE = [
  { name: '🐟 Cá thường', rarity: 'Thường', coins: 10, chance: 40 },
  { name: '🐠 Cá nhiệt đới', rarity: 'Không phổ biến', coins: 25, chance: 25 },
  { name: '🐡 Cá nóc', rarity: 'Hiếm', coins: 50, chance: 15 },
  { name: '🦈 Cá mập nhỏ', rarity: 'Rất hiếm', coins: 100, chance: 8 },
  { name: '🐙 Bạch tuộc', rarity: 'Sử thi', coins: 200, chance: 5 },
  { name: '🐋 Cá voi!', rarity: 'Huyền thoại', coins: 500, chance: 2 },
  { name: '👢 Chiếc giày cũ', rarity: 'Tệ', coins: 0, chance: 5 },
];

function getFish() {
  const rand = Math.random() * 100;
  let cumulative = 0;
  for (const fish of FISH_TABLE) {
    cumulative += fish.chance;
    if (rand <= cumulative) return fish;
  }
  return FISH_TABLE[0];
}

const RARITY_COLORS = {
  'Thường': 0x95A5A6,
  'Không phổ biến': 0x2ECC71,
  'Hiếm': 0x3498DB,
  'Rất hiếm': 0x9B59B6,
  'Sử thi': 0xF39C12,
  'Huyền thoại': 0xE74C3C,
  'Tệ': 0x7F8C8D,
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('fish')
    .setDescription('🎣 Câu cá kiếm tiền xu')
    .addSubcommand(sub => sub.setName('cast').setDescription('Thả câu'))
    .addSubcommand(sub => sub.setName('balance').setDescription('Xem số tiền xu của bạn')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'balance') {
      const coins = getCoins(interaction.user.id);
      return interaction.reply({
        embeds: [new EmbedBuilder()
          .setTitle('💰 Ví Tiền Của Bạn')
          .setDescription(`**${interaction.user.username}** có **${coins} 🪙 xu**`)
          .setColor(0xF1C40F)
          .setThumbnail(interaction.user.displayAvatarURL())
        ]
      });
    }

    // Câu cá
    if (isFishing(interaction.user.id)) {
      return interaction.reply({ content: '⏳ Bạn đang câu cá rồi! Hãy chờ chút...', ephemeral: true });
    }

    startFishing(interaction.user.id);
    const waitTime = 3000 + Math.random() * 5000; // 3-8 giây

    await interaction.reply({
      embeds: [new EmbedBuilder()
        .setTitle('🎣 Đang Câu Cá...')
        .setDescription(`<@${interaction.user.id}> đã thả câu xuống nước...\n⏳ Hãy chờ trong giây lát!`)
        .setColor(0x3498DB)
      ]
    });

    setTimeout(async () => {
      stopFishing(interaction.user.id);
      const fish = getFish();
      const newBalance = addCoins(interaction.user.id, fish.coins);

      const embed = new EmbedBuilder()
        .setTitle(fish.coins > 0 ? '🎉 Câu Được Rồi!' : '😅 Không May...')
        .setDescription(
          `<@${interaction.user.id}> đã câu được: **${fish.name}**\n` +
          `**Độ hiếm:** ${fish.rarity}\n` +
          `**Xu nhận được:** ${fish.coins > 0 ? `+${fish.coins} 🪙` : 'Không có'}\n` +
          `**Tổng xu:** ${newBalance} 🪙`
        )
        .setColor(RARITY_COLORS[fish.rarity] || 0x95A5A6)
        .setFooter({ text: 'Dùng /fish cast để câu tiếp!' })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    }, waitTime);
  }
};
