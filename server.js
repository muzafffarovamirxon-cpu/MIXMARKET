const express = require('express');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
const PORT = 3000;
const CONFIG_PATH = path.join(__dirname, 'bot_config.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

let botConfig = { token: null, adminChatId: null, botActive: false };
let botInstance = null;

try {
    if (fs.existsSync(CONFIG_PATH)) {
        botConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    }
} catch (e) { }

function initBot() {
    if (!botConfig.token) return;
    try {
        const TelegramBot = require('node-telegram-bot-api');
        botInstance = new TelegramBot(botConfig.token, { polling: true });

        botInstance.onText(/\/start/, (msg) => {
            const chatId = msg.chat.id;
            const name = msg.from.first_name || 'Foydalanuvchi';
            botConfig.adminChatId = chatId;
            botConfig.botActive = true;
            fs.writeFileSync(CONFIG_PATH, JSON.stringify(botConfig, null, 2));
            botInstance.sendMessage(chatId,
                `✅ Assalomu alaykum, ${name}!\n\n` +
                `Siz MIX MARKET botiga ulandingiz.\n` +
                `📢 Endi buyurtmalar haqida bildirishnomalar shu yerga keladi.`
            );
        });

        let pollErrorCount = 0;
        botInstance.on('polling_error', (err) => {
            pollErrorCount++;
            if (pollErrorCount <= 3) {
                console.log('Bot polling error:', err.message);
            }
            if (pollErrorCount > 10) {
                console.log('❌ Bot token notog\'ri, polling to\'xtatildi');
                botInstance.stopPolling().catch(() => {});
                botConfig.botActive = false;
                fs.writeFileSync(CONFIG_PATH, JSON.stringify(botConfig, null, 2));
            }
        });

        botInstance.getMe().then((me) => {
            console.log(`✅ Telegram bot ishga tushdi: @${me.username}`);
            botConfig.botActive = true;
            fs.writeFileSync(CONFIG_PATH, JSON.stringify(botConfig, null, 2));
        }).catch((err) => {
            console.log('❌ Bot token notog\'ri:', err.message);
            botConfig.botActive = false;
            fs.writeFileSync(CONFIG_PATH, JSON.stringify(botConfig, null, 2));
        });
    } catch (e) {
        console.log('❌ Bot ishga tushmadi:', e.message);
    }
}

app.get('/api/config', (req, res) => {
    res.json({
        botActive: botConfig.botActive,
        adminChatId: botConfig.adminChatId,
        hasToken: !!botConfig.token
    });
});

app.post('/api/bot/setup', (req, res) => {
    const { token } = req.body;
    if (!token) {
        return res.status(400).json({ error: 'Token talab qilinadi' });
    }
    botConfig.token = token;
    botConfig.botActive = false;
    botConfig.adminChatId = null;
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(botConfig, null, 2));

    if (botInstance) {
        botInstance.stopPolling().catch(() => { });
    }
    initBot();

    res.json({ message: 'Bot sozlandi! /start buyrug\'ini bosing.', success: true });
});

app.post('/api/order', (req, res) => {
    const order = req.body;
    console.log('📦 Yangi buyurtma:', order);

    const msg = formatOrderMessage(order);

    if (botInstance && botConfig.adminChatId) {
        botInstance.sendMessage(botConfig.adminChatId, msg, { parse_mode: 'HTML' })
            .then(() => {
                console.log('✅ Buyurtma Telegramga yuborildi');
            })
            .catch((err) => {
                console.log('❌ Telegramga yuborishda xatolik:', err.message);
            });
    }

    res.json({ message: 'Buyurtma qabul qilindi!', success: true });
});

function formatOrderMessage(order) {
    const items = order.items || [];
    const itemsList = items.map((item, i) =>
        `${i + 1}. ${item.title}${item.size ? ` (${item.size})` : ''} - ${item.qty} x ${Number(item.price).toLocaleString()} so'm`
    ).join('\n');

    const total = items.reduce((s, i) => s + Number(i.price) * i.qty, 0);

    return (
        `━━━━━━━━━━━━━━━━━\n` +
        `🛒 <b>YANGI BUYURTMA!</b>\n` +
        `━━━━━━━━━━━━━━━━━\n\n` +
        `📋 <b>Mahsulotlar:</b>\n${itemsList}\n\n` +
        `💰 <b>Jami:</b> ${total.toLocaleString()} so'm\n\n` +
        `👤 <b>Xaridor:</b> ${order.name || 'Ko\'rsatilmagan'}\n` +
        `📞 <b>Telefon:</b> ${order.phone || 'Ko\'rsatilmagan'}\n` +
        `📍 <b>Manzil:</b> ${order.address || 'Ko\'rsatilmagan'}\n\n` +
        `🕐 <b>Vaqt:</b> ${new Date().toLocaleString('uz-UZ')}\n` +
        `━━━━━━━━━━━━━━━━━`
    );
}

app.post('/api/bot/reset', (req, res) => {
    if (botInstance) {
        botInstance.stopPolling().catch(() => { });
        botInstance = null;
    }
    botConfig = { token: null, adminChatId: null, botActive: false };
    if (fs.existsSync(CONFIG_PATH)) {
        fs.unlinkSync(CONFIG_PATH);
    }
    res.json({ message: 'Bot o\'chirildi', success: true });
});

if (botConfig.token) {
    initBot();
}

app.listen(PORT, () => {
    console.log(`\n🚀 MIX MARKET server ishga tushdi!`);
    console.log(`🌐 http://localhost:${PORT}`);
    console.log(`📢 Telegram bot: ${botConfig.botActive ? '✅ Ulangan' : '❌ Token kiritilmagan'}\n`);
});
