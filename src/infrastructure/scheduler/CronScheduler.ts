import { CronJob } from 'cron';
import { ScanUseCase } from '../../application/usecases/ScanUseCase';

export class CronScheduler {
  private job: CronJob | null = null;

  constructor(private scanUseCase: ScanUseCase) {}

  start(): void {
    // 每週五 UTC 收盤後執行 (週五 21:30 UTC，約美股收盤後30分鐘)
    this.job = new CronJob(
      '30 21 * * 5', // 分 時 日 月 週 (週五)
      async () => {
        console.log('Starting scheduled scan...');
        try {
          await this.scanUseCase.execute();
          console.log('Scheduled scan completed successfully');
        } catch (error) {
          console.error('Scheduled scan failed:', error);
        }
      },
      null, // onComplete
      true, // start immediately
      'UTC' // timezone
    );

    console.log('Scheduler started - will run every Friday at 21:30 UTC');
  }

  stop(): void {
    if (this.job) {
      this.job.stop();
      this.job = null;
      console.log('Scheduler stopped');
    }
  }

  async runOnce(): Promise<void> {
    console.log('Running manual scan...');
    await this.scanUseCase.execute();
  }
}