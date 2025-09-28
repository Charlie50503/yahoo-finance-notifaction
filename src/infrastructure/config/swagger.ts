export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Stock Alert System API',
    version: '1.0.0',
    description: '股票買進時間點通知器 API',
  },
  servers: [
    {
      url: '/api',
      description: 'API Server',
    },
  ],
  paths: {
    '/healthz': {
      get: {
        summary: '健康檢查',
        responses: {
          '200': {
            description: '系統狀態正常',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string' },
                    timestamp: { type: 'string' },
                    service: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/rules': {
      get: {
        summary: '取得所有規則',
        responses: {
          '200': {
            description: '規則列表',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Rule' }
                }
              }
            }
          }
        }
      },
      post: {
        summary: '建立新規則',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateRule' }
            }
          }
        },
        responses: {
          '201': {
            description: '規則建立成功',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Rule' }
              }
            }
          }
        }
      }
    },
    '/rules/{id}': {
      get: {
        summary: '取得特定規則',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          '200': {
            description: '規則詳情',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Rule' }
              }
            }
          }
        }
      },
      put: {
        summary: '更新規則',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateRule' }
            }
          }
        },
        responses: {
          '200': {
            description: '規則更新成功',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Rule' }
              }
            }
          }
        }
      },
      delete: {
        summary: '刪除規則',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' }
          }
        ],
        responses: {
          '204': {
            description: '規則刪除成功'
          }
        }
      }
    },
    '/run/scan': {
      post: {
        summary: '執行掃描',
        responses: {
          '200': {
            description: '掃描結果',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    totalAnalyzed: { type: 'number' },
                    alertsTriggered: { type: 'number' },
                    results: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/ScanResult' }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/backtest': {
      get: {
        summary: '執行回測',
        parameters: [
          {
            name: 'symbol',
            in: 'query',
            required: true,
            schema: { type: 'string' }
          },
          {
            name: 'weeks',
            in: 'query',
            schema: { type: 'number', default: 52 }
          },
          {
            name: 'drawdownPct',
            in: 'query',
            schema: { type: 'number', default: 15 }
          },
          {
            name: 'k',
            in: 'query',
            schema: { type: 'number', default: 9 }
          },
          {
            name: 'd',
            in: 'query',
            schema: { type: 'number', default: 3 }
          }
        ],
        responses: {
          '200': {
            description: '回測結果',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BacktestResult' }
              }
            }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      Rule: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          symbol: { type: 'string' },
          normalized: { type: 'string' },
          market: { type: 'string', enum: ['TW', 'US'] },
          enabled: { type: 'boolean' },
          kdThresholdK: { type: 'number' },
          kdUseCross: { type: 'boolean' },
          drawdownPct: { type: 'number' },
          drawdownWindow: { type: 'string', enum: ['52w', 'All', 'N'] },
          sentimentMode: { type: 'string', enum: ['NONE', 'AND', 'OR'] },
          fngEnabled: { type: 'boolean' },
          fngThreshold: { type: 'number' },
          vixEnabled: { type: 'boolean' },
          vixThreshold: { type: 'number' },
          cooldownHours: { type: 'number' },
          notes: { type: 'string' },
          updatedAt: { type: 'string' }
        }
      },
      CreateRule: {
        type: 'object',
        required: ['symbol', 'normalized', 'market'],
        properties: {
          symbol: { type: 'string' },
          normalized: { type: 'string' },
          market: { type: 'string', enum: ['TW', 'US'] },
          enabled: { type: 'boolean', default: true },
          kdThresholdK: { type: 'number', default: 25 },
          kdUseCross: { type: 'boolean', default: false },
          drawdownPct: { type: 'number', default: 15 },
          drawdownWindow: { type: 'string', enum: ['52w', 'All', 'N'], default: '52w' },
          sentimentMode: { type: 'string', enum: ['NONE', 'AND', 'OR'], default: 'OR' },
          fngEnabled: { type: 'boolean', default: true },
          fngThreshold: { type: 'number', default: 40 },
          vixEnabled: { type: 'boolean', default: true },
          vixThreshold: { type: 'number', default: 30 },
          cooldownHours: { type: 'number', default: 24 },
          notes: { type: 'string' }
        }
      },
      UpdateRule: {
        type: 'object',
        properties: {
          symbol: { type: 'string' },
          normalized: { type: 'string' },
          market: { type: 'string', enum: ['TW', 'US'] },
          enabled: { type: 'boolean' },
          kdThresholdK: { type: 'number' },
          kdUseCross: { type: 'boolean' },
          drawdownPct: { type: 'number' },
          drawdownWindow: { type: 'string', enum: ['52w', 'All', 'N'] },
          sentimentMode: { type: 'string', enum: ['NONE', 'AND', 'OR'] },
          fngEnabled: { type: 'boolean' },
          fngThreshold: { type: 'number' },
          vixEnabled: { type: 'boolean' },
          vixThreshold: { type: 'number' },
          cooldownHours: { type: 'number' },
          notes: { type: 'string' }
        }
      },
      ScanResult: {
        type: 'object',
        properties: {
          symbol: { type: 'string' },
          price: { type: 'number' },
          kdj: {
            type: 'object',
            properties: {
              k: { type: 'number' },
              d: { type: 'number' },
              j: { type: 'number' }
            }
          },
          drawdown: { type: 'number' },
          triggeredConditions: {
            type: 'array',
            items: { type: 'string' }
          }
        }
      },
      BacktestResult: {
        type: 'object',
        properties: {
          symbol: { type: 'string' },
          period: { type: 'string' },
          totalSignals: { type: 'number' },
          kdSignals: { type: 'number' },
          drawdownSignals: { type: 'number' },
          combinedSignals: { type: 'number' },
          statistics: {
            type: 'object',
            properties: {
              avgDaysBetweenSignals: { type: 'number' },
              signalFrequency: { type: 'string' }
            }
          }
        }
      }
    }
  }
};