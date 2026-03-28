require('dotenv').config();
const axios = require('axios');
const TelegramBot = require('node-telegram-bot-api');

const BOT_TOKEN = process.env.BOT_TOKEN;

if (!BOT_TOKEN) {
    console.error(' BOT_TOKEN not found in environment variables');
    process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

console.log(' Bot is running...');

bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const text = msg.text;

    if (text === '/start') {
        bot.sendMessage(chatId, 'Welcome to the Wikipedia Bot! \n\nSend me any topic to get a summary from Wikipedia.');
    } else if (text) {
        try {
            const encodedText = encodeURIComponent(text);
            const res = await axios.get(
                `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedText}`,
                {
                    headers: {
                        'User-Agent': 'WikiTelegramBot/1.0'
                    }
                }
            );

            const data = res.data;

            if (data.type === 'standard') {
                const escapeHtml = (str) => {
                    return str
                        .replace(/&/g, '&amp;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;')
                        .replace(/'/g, '&#39;');
                };

                const title = escapeHtml(data.title || '');
                const extract = escapeHtml(data.extract || '');
                const url = data.content_urls?.desktop?.page || '';

                const message = `${title}\n\n${extract}\n\n🔗 ${url}`;
                bot.sendMessage(chatId, message);
            } else {
                bot.sendMessage(chatId, 'Sorry, I couldn\'t find a standard article for that topic. Try a different search term.');
            }
        } catch (err) {
            console.error('Error fetching Wikipedia:', err.message);
            bot.sendMessage(chatId, 'Sorry, I couldn\'t find that on Wikipedia. Please check your spelling or try a different topic.');
        }
    }
});