import type { FastifyServerOptions } from 'fastify';
import type { AppEnv } from '../env.js';

type LoggerConfig = Exclude<FastifyServerOptions['logger'], boolean | undefined>;

export function buildLoggerOptions(level: AppEnv['LOG_LEVEL']): LoggerConfig {
  return {
    level,
    // Log events, not people: redact headers, cookies, bodies, IPs, names, phones, locations, and text.
    redact: {
      paths: [
        'req.headers',
        'req.body',
        'req.remoteAddress',
        'req.remotePort',
        'res.headers',
        '*.authorization',
        '*.cookie',
        '*.cookies',
        '*.ip',
        '*.remoteAddress',
        '*.name',
        '*.phone',
        '*.location',
        '*.message',
        '*.text',
        '*.ciphertext',
        '*.password',
        '*.token',
      ],
      censor: '[REDACTED]',
    },
    serializers: {
      req(request) {
        return {
          method: request.method,
          url: request.url,
        };
      },
      res(reply) {
        return {
          statusCode: reply.statusCode,
        };
      },
    },
  };
}
