import * as express from 'express';
import * as cors from 'cors';
import * as swaggerUi from 'swagger-ui-express';
import { createRoutes } from './interface/routes';
import { setupDependencies } from './infrastructure/config/dependencies';
import { swaggerSpec } from './infrastructure/config/swagger';

export async function createApp() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Setup dependencies
  const { ruleController, scanController, backtestController } = await setupDependencies();

  // Routes
  app.use('/api', createRoutes(ruleController, scanController, backtestController));

  // Swagger documentation
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  // Root endpoint
  app.get('/', (req, res) => {
    res.json({
      message: 'Stock Alert System API',
      version: '1.0.0',
      docs: '/docs'
    });
  });

  return app;
}