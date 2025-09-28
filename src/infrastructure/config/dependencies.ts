import { GoogleSheetsRepository } from '../repositories/GoogleSheetsRepository';
import { YahooFinanceProvider } from '../providers/YahooFinanceProvider';
import { SentimentProvider } from '../providers/SentimentProvider';
import { EmailNotificationService } from '../services/EmailNotificationService';
import { KDJCalculator } from '../../application/services/KDJCalculator';
import { ScanUseCase } from '../../application/usecases/ScanUseCase';
import { BacktestUseCase } from '../../application/usecases/BacktestUseCase';
import { RuleController } from '../../interface/controllers/RuleController';
import { ScanController } from '../../interface/controllers/ScanController';
import { BacktestController } from '../../interface/controllers/BacktestController';

export async function setupDependencies() {
  // Environment variables
  const {
    GOOGLE_SHEETS_SPREADSHEET_ID,
    GOOGLE_CLIENT_EMAIL,
    GOOGLE_PRIVATE_KEY,
    MAIL_HOST,
    MAIL_PORT,
    MAIL_SECURE,
    MAIL_USER,
    MAIL_PASS,
    MAIL_FROM,
    MAIL_TO
  } = process.env;

  if (!GOOGLE_SHEETS_SPREADSHEET_ID || !GOOGLE_CLIENT_EMAIL || !GOOGLE_PRIVATE_KEY) {
    throw new Error('Missing Google Sheets configuration. Required: GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY');
  }

  // Initialize repositories
  const ruleRepository = new GoogleSheetsRepository(
    GOOGLE_SHEETS_SPREADSHEET_ID,
    GOOGLE_CLIENT_EMAIL,
    GOOGLE_PRIVATE_KEY
  );
  await ruleRepository.initialize();

  // Initialize providers
  const priceProvider = new YahooFinanceProvider();
  const sentimentProvider = new SentimentProvider();

  // Initialize services
  const notificationService = new EmailNotificationService({
    host: MAIL_HOST || 'localhost',
    port: parseInt(MAIL_PORT || '587'),
    secure: MAIL_SECURE === 'true',
    user: MAIL_USER || '',
    pass: MAIL_PASS || '',
    from: MAIL_FROM || 'alerts@example.com',
    to: MAIL_TO || 'user@example.com'
  });

  const kdjCalculator = new KDJCalculator();

  // Initialize use cases
  const scanUseCase = new ScanUseCase(
    ruleRepository,
    priceProvider,
    sentimentProvider,
    notificationService,
    kdjCalculator
  );

  const backtestUseCase = new BacktestUseCase(
    priceProvider,
    kdjCalculator
  );

  // Initialize controllers
  const ruleController = new RuleController(ruleRepository);
  const scanController = new ScanController(scanUseCase);
  const backtestController = new BacktestController(backtestUseCase);

  return {
    ruleRepository,
    priceProvider,
    sentimentProvider,
    notificationService,
    kdjCalculator,
    scanUseCase,
    backtestUseCase,
    ruleController,
    scanController,
    backtestController
  };
}