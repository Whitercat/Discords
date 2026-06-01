const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getCoins, addCoins, removeCoins } = require('../../utils/store');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('dice')
    .setDescription('🎲 Lắc xí ngầu')
    .addIntegerOption(opt =>
      opt.setName('bet')
        .setDescription('Số xu cược (0 = chơi không tiền)')
        .setMinValue(0)
        .setMaxValue(1000)
        .setRequired(false)
    )
    .addIntegerOption(opt =>
      opt.setName('guess')
        .setDescription('Dự đoán tổng 2 xúc xắc (2-12)')
        .setMinValue(2)
        .setMaxValue(12)
        .setRequired(false)
    ),

  async execute(interaction) {
    const bet = interaction.options.getInteger('bet') ?? 0;
    const guess = interaction.options.getInteger('guess');

    // Kiểm tra xu nếu cược
    if (bet > 0) {
      const coins = getCoins(interaction.user.id);
      if (coins < bet) {
        return interaction.reply({
          content: `❌ Bạn không đủ xu! Bạn có **${coins} 🪙** nhưng muốn cược **${bet} 🪙**`,
          ephemeral: true
        });
      }
    }

    // Lắc xúc xắc
    const die1 = Math.floor(Math.random() * 6) + 1;
    const die2 = Math.floor(Math.random() * 6) + 1;
    const total = die1 + die2;

    const diceFaces = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

    let resultText = '';
    let color = 0x3498DB;
    let reward = 0;

    if (bet > 0 && guess) {
      if (guess === total) {
        // Thắng! x5
        reward = bet * 5;
        addCoins(interaction.user.id, reward - bet); // net gain
        resultText = `\n🎉 **CHÍNH XÁC!** Bạn thắng **+${reward - bet} 🪙**!`;
        color = 0xF1C40F;
      } else {
        removeCoins(interaction.user.id, bet);
        resultText = `\n😢 Sai rồi! Bạn mất **-${bet} 🪙**. Đúng là **${total}**`;
        color = 0xE74C3C;
      }
    } else if (bet > 0) {
      // Không đoán số, lẻ/chẵn tự động
      const isEven = total % 2 === 0;
      const betType = Math.random() > 0.5 ? 'chẵn' : 'lẻ';
      const won = (isEven && betType === 'chẵn') || (!isEven && betType === 'lẻ');
      if (won) {
        addCoins(interaction.user.id, bet);
        resultText = `\n🎉 Bot đoán **${betType}** - **${won ? 'ĐÚNG' : 'SAI'}!** +${bet} 🪙`;
        color = 0x2ECC71;
      } else {
        removeCoins(interaction.user.id, bet);
        resultText = `\n😢 Bot đoán **${betType}** - **SAI!** -${bet} 🪙`;
        color = 0xE74C3C;
      }
    }

    const newBalance = getCoins(interaction.user.id);

    const embed = new EmbedBuilder()
      .setTitle('🎲 Lắc Xí Ngầu!')
      .setDescription(
        `${diceFaces[die1]} ${diceFaces[die2]}\n` +
        `**${die1}** + **${die2}** = **${total}**` +
        (guess ? `\nDự đoán của bạn: **${guess}**` : '') +
        resultText +
        (bet > 0 ? `\n\n💰 Số xu hiện tại: **${newBalance} 🪙**` : '')
      )
      .setColor(color)
      .setFooter({ text: `${interaction.user.username} lắc xúc xắc` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};
