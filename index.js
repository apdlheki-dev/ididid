const TelegramBot = require('node-telegram-bot-api');
const OpenAI = require('openai');

const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const bot = new TelegramBot(TELEGRAM_TOKEN, {
  polling: true
});

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY
});

const chats = {};

bot.on('message', async (msg) => {

  const chatId = msg.chat.id;
  const text = msg.text;

  if (!text) return;

  if (!chats[chatId]) {
    chats[chatId] = [
      {
        role: "system",
        content: "You are a helpful AI assistant."
      }
    ];
  }

  chats[chatId].push({
    role: "user",
    content: text
  });

  try {

    bot.sendChatAction(chatId, 'typing');

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: chats[chatId]
    });

    const reply = response.choices[0].message.content;

    chats[chatId].push({
      role: "assistant",
      content: reply
    });

    bot.sendMessage(chatId, reply);

  } catch (error) {

    console.log(error);

    bot.sendMessage(chatId, "صار خطأ");
  }
});

console.log("البوت شغال...");
