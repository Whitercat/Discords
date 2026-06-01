# 🤖 Discord Bot Đa Năng

Bot Discord với đầy đủ tính năng: Giveaway, Câu cá, Xí ngầu, Ship, Ticket, Countdown và DM riêng tư.

## ✨ Tính Năng

| Lệnh | Mô tả |
|------|-------|
| `/giveaway start` | Tạo giveaway với giải thưởng, thời gian, số người thắng |
| `/fish cast` | Câu cá ngẫu nhiên, kiếm xu (6 loại cá + đồ vật) |
| `/fish balance` | Xem số xu hiện có |
| `/dice` | Lắc 2 xúc xắc, có thể cược xu |
| `/ship @user1 @user2` | Ship hai người, tính % hợp nhau |
| `/ticket` | Tạo channel ticket riêng tư với staff |
| `/countdown` | Đếm ngược sự kiện, tự nhắc nhở khi còn 5 phút |
| `/dm @user` | Gửi DM riêng tư (cần quyền Moderator) |
| `/help` | Xem toàn bộ lệnh |

---

## 🚀 Cài Đặt & Deploy

### Bước 1: Tạo Bot Discord

1. Vào [Discord Developer Portal](https://discord.com/developers/applications)
2. Nhấn **New Application** → đặt tên bot
3. Vào tab **Bot** → nhấn **Reset Token** → copy token
4. Bật tất cả **Privileged Gateway Intents**:
   - ✅ Server Members Intent
   - ✅ Message Content Intent
   - ✅ Presence Intent
5. Vào **OAuth2 > URL Generator**:
   - Scopes: `bot`, `applications.commands`
   - Bot Permissions: `Administrator` (hoặc chọn từng quyền cần thiết)
6. Copy URL → mời bot vào server của bạn

### Bước 2: Deploy lên Railway qua GitHub

#### 2a. Push code lên GitHub
```bash
git init
git add .
git commit -m "Initial commit: Discord bot"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

#### 2b. Deploy trên Railway
1. Vào [railway.app](https://railway.app) → **New Project**
2. Chọn **Deploy from GitHub repo**
3. Chọn repository của bạn
4. Railway sẽ tự detect Node.js và deploy!

#### 2c. Cài biến môi trường trên Railway
Vào **Settings > Variables** trong Railway project, thêm:

| Variable | Giá trị |
|----------|---------|
| `DISCORD_TOKEN` | Token bot từ Developer Portal |
| `GUILD_ID` | ID server (bật Developer Mode > chuột phải server > Copy ID) |
| `SUPPORT_ROLE_ID` | *(Tùy chọn)* ID role staff được xem ticket |
| `TICKET_LOG_CHANNEL` | *(Tùy chọn)* ID channel để log ticket mới |

### Bước 3: Auto-deploy

Mỗi khi bạn push code lên GitHub branch `main`, Railway sẽ **tự động deploy lại**.

---

## 📁 Cấu Trúc Dự Án

```
discord-bot/
├── index.js                    # Entry point
├── package.json
├── railway.json                # Cấu hình Railway
├── .env.example                # Template biến môi trường
├── .gitignore
├── commands/
│   ├── fun/
│   │   └── ship.js             # 💕 Ship command
│   ├── games/
│   │   ├── fish.js             # 🎣 Câu cá
│   │   └── dice.js             # 🎲 Xí ngầu
│   └── utility/
│       ├── giveaway.js         # 🎉 Giveaway
│       ├── ticket.js           # 🎫 Ticket
│       ├── countdown.js        # ⏰ Đếm ngược
│       ├── dm.js               # 📨 DM riêng tư
│       └── help.js             # 📚 Help
├── events/
│   ├── ready.js                # Bot ready event
│   └── giveawayScheduler.js   # Auto-end giveaway
└── utils/
    ├── store.js                # In-memory data store
    ├── embeds.js               # Embed builders
    └── buttonHandler.js        # Button interaction handler
```

---

## 🎮 Hướng Dẫn Sử Dụng

### 🎉 Giveaway
```
/giveaway start prize:iPhone 15 duration:24h winners:1
```
- Bot đăng embed giveaway với nút "Tham gia"
- Sau thời gian đã đặt, bot tự động chọn người thắng ngẫu nhiên

### 🎣 Câu Cá
```
/fish cast     → thả câu (3-8 giây)
/fish balance  → xem xu
```
**Bảng cá:**
- 🐟 Cá thường (40%) → 10 xu
- 🐠 Cá nhiệt đới (25%) → 25 xu  
- 🐡 Cá nóc (15%) → 50 xu
- 🦈 Cá mập (8%) → 100 xu
- 🐙 Bạch tuộc (5%) → 200 xu
- 🐋 Cá voi (2%) → 500 xu
- 👢 Giày cũ (5%) → 0 xu

### 🎲 Xí Ngầu
```
/dice                        → lắc không cược
/dice bet:50                 → cược 50 xu (lẻ/chẵn)
/dice bet:50 guess:7         → đoán đúng tổng x5 xu!
```

### 💕 Ship
```
/ship user1:@An user2:@Bình  → ship 2 người
/ship user1:@An              → ship với bạn
```

### 🎫 Ticket
```
/ticket reason:Cần hỗ trợ kỹ thuật
```
- Tạo channel riêng `ticket-username`
- Chỉ user + staff (SUPPORT_ROLE_ID) thấy được
- Nút "Đóng Ticket" để xóa channel

### ⏰ Countdown
```
/countdown duration:2h event:Raid Boss
/countdown duration:30m
```

### 📨 DM Riêng Tư
```
/dm user:@An message:Chào bạn!
```
*(Cần quyền Moderate Members)*

---

## 🔧 Chạy Local (Development)

```bash
# Clone repo
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd discord-bot

# Cài dependencies
npm install

# Tạo file .env
cp .env.example .env
# → Chỉnh sửa .env với token và IDs của bạn

# Chạy bot
npm start

# Hoặc development mode (auto-restart)
npm run dev
```

---

## ⚠️ Lưu Ý

- **Dữ liệu không persistent**: Giveaway, xu, ticket sẽ mất khi bot restart. Để lưu lâu dài, thêm **MongoDB Atlas** hoặc **SQLite**.
- **Railway free tier**: Có giới hạn giờ chạy. Nâng lên plan trả phí để bot chạy 24/7.
- **Slash commands**: Mất đến 1 giờ để hiển thị toàn cầu sau khi đăng ký lần đầu.
