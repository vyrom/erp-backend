import axios from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  console.error('Error: TELEGRAM_BOT_TOKEN is not defined in .env');
  process.exit(1);
}

async function getUpdates() {
  try {
    const response = await axios.get(
      `https://api.telegram.org/bot${token}/getUpdates`,
    );
    const updates = response.data.result;

    if (updates.length === 0) {
      console.log(
        'No updates found. Please send a message to your bot @CoffeeStockM10_bot on Telegram and run this script again.',
      );
    } else {
      console.log('Found updates! Here are the recent chats:');
      updates.forEach((update: any) => {
        const message =
          update.message || update.channel_post || update.my_chat_member;
        if (message && message.chat) {
          console.log(
            `- Chat ID: ${message.chat.id} (Type: ${message.chat.type}, Title/Name: ${message.chat.title || message.chat.username || message.chat.first_name})`,
          );
        }
      });
    }
  } catch (error: any) {
    console.error('Error fetching updates:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
}

getUpdates();
