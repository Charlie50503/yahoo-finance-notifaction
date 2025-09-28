import * as nodemailer from 'nodemailer';
import { INotificationService, NotificationData } from '../../domain/services/INotificationService';

export class EmailNotificationService implements INotificationService {
  private transporter: nodemailer.Transporter;

  constructor(
    private config: {
      host: string;
      port: number;
      secure: boolean;
      user: string;
      pass: string;
      from: string;
      to: string;
    }
  ) {
    this.transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });
  }

  async sendAlert(data: NotificationData): Promise<void> {
    const html = this.generateAlertHtml([data]);
    
    await this.transporter.sendMail({
      from: this.config.from,
      to: this.config.to,
      subject: `股票買進信號 - ${data.symbol}`,
      html,
    });
  }

  async sendBatchAlert(data: NotificationData[]): Promise<void> {
    if (data.length === 0) return;

    const html = this.generateAlertHtml(data);
    const symbols = data.map(d => d.symbol).join(', ');
    
    await this.transporter.sendMail({
      from: this.config.from,
      to: this.config.to,
      subject: `股票買進信號 - ${symbols}`,
      html,
    });
  }

  private generateAlertHtml(data: NotificationData[]): string {
    const tableRows = data.map(item => `
      <tr>
        <td>${item.symbol}</td>
        <td>$${item.price.toFixed(2)}</td>
        <td>${item.k.toFixed(2)}</td>
        <td>${item.d.toFixed(2)}</td>
        <td>${item.drawdown.toFixed(2)}%</td>
        <td>${item.fng || 'N/A'}</td>
        <td>${item.vix?.toFixed(2) || 'N/A'}</td>
        <td>${item.triggeredConditions.join(', ')}</td>
        <td>${item.timestamp.toLocaleString()}</td>
      </tr>
    `).join('');

    return `
      <html>
        <head>
          <style>
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .alert { color: #d9534f; font-weight: bold; }
          </style>
        </head>
        <body>
          <h2>🚨 股票買進時間點通知</h2>
          <p>以下股票符合買進條件：</p>
          
          <table>
            <thead>
              <tr>
                <th>股票代號</th>
                <th>當前價格</th>
                <th>K值</th>
                <th>D值</th>
                <th>回檔幅度</th>
                <th>恐慌指數</th>
                <th>VIX</th>
                <th>觸發條件</th>
                <th>時間</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
          
          <hr>
          <p><small>此為自動化股票分析通知，請謹慎投資。</small></p>
        </body>
      </html>
    `;
  }
}