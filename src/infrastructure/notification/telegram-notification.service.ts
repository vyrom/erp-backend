import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { NotificationService } from '../../domain/service/notification.service';
import { Order } from '../../domain/model/order.model';
import { InventoryItem } from '../../domain/model/inventory-item.model';
import { Warehouse } from '../../domain/model/warehouse.model';

@Injectable()
export class TelegramNotificationService implements NotificationService {
  private readonly logger = new Logger(TelegramNotificationService.name);
  private readonly botToken: string;
  private readonly chatId: string;

  constructor(private readonly configService: ConfigService) {
    this.botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    this.chatId = this.configService.get<string>('TELEGRAM_CHAT_ID');

    if (!this.botToken) {
      this.logger.warn(
        'TELEGRAM_BOT_TOKEN is not defined. Notifications will be disabled.',
      );
    }
    if (!this.chatId) {
      this.logger.warn(
        'TELEGRAM_CHAT_ID is not defined. Notifications will be disabled.',
      );
    }
  }

  async sendOrderNotification(order: Order): Promise<void> {
    if (!this.botToken || !this.chatId) {
      this.logger.warn('Telegram credentials missing. Skipping notification.');
      return;
    }

    try {
      const message = this.formatOrderMessage(order);
      const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;

      await axios.post(url, {
        chat_id: this.chatId,
        text: message,
        parse_mode: 'Markdown',
      });

      this.logger.log(`Order notification sent for Order #${order.id}`);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        this.logger.error(
          `Failed to send Telegram notification: ${JSON.stringify(error.response.data)}`,
        );
      } else {
        this.logger.error(
          'Failed to send Telegram notification',
          error.message,
        );
      }
      // We don't throw here to avoid failing the order process just because notification failed
    }
  }

  async sendLowStockNotification(
    product: InventoryItem,
    warehouse: Warehouse | undefined,
    quantity: number,
  ): Promise<void> {
    if (!this.botToken || !this.chatId) {
      this.logger.warn('Telegram credentials missing. Skipping notification.');
      return;
    }

    try {
      const productName = product.name || 'Unknown Item';
      const sku = product.sku || '';
      const warehouseName = warehouse ? warehouse.name : 'Unknown Warehouse';
      const reorderLevel =
        typeof product.reorderLevel === 'number' ? product.reorderLevel : 0;
      const reorderQuantity =
        typeof product.reorderQuantity === 'number'
          ? product.reorderQuantity
          : 0;

      const messageLines = [
        '*⚠️ Low Stock Alert*',
        '',
        `*Item:* ${productName}${sku ? ` (SKU: \`${sku}\`)` : ''}`,
        `*Warehouse:* ${warehouseName}`,
        `*Current Stock:* ${quantity}`,
      ];

      if (reorderLevel > 0) {
        messageLines.push(`*Reorder Level:* ${reorderLevel}`);
      }

      if (reorderQuantity > 0) {
        messageLines.push(`*Suggested Order Qty:* ${reorderQuantity}`);
      }

      const message = messageLines.join('\n');
      const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;

      await axios.post(url, {
        chat_id: this.chatId,
        text: message,
        parse_mode: 'Markdown',
      });

      this.logger.log(
        `Low stock notification sent for ${productName} in ${warehouseName}`,
      );
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        this.logger.error(
          `Failed to send Telegram low stock notification: ${JSON.stringify(
            error.response.data,
          )}`,
        );
      } else {
        this.logger.error(
          'Failed to send Telegram low stock notification',
          (error as Error).message,
        );
      }
    }
  }

  private formatOrderMessage(order: Order): string {
    const customerName = order.customer ? order.customer.name : 'Guest';
    const itemsList = order.items
      .map(
        (item) =>
          `- ${item.quantity}x ${item.product?.name || 'Unknown Item'} ($${Number(item.subtotal).toFixed(2)})`,
      )
      .join('\n');

    return `
*✅ New Order Completed!*

*Order ID:* \`${order.id.split('-')[0]}\`
*Customer:* ${customerName}
*Total:* $${Number(order.totalAmount).toFixed(2)}
*Payment:* ${order.paymentMethod}

*Items:*
${itemsList}

_Time: ${new Date().toLocaleString()}_
    `.trim();
  }
}
