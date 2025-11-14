import { transports, format } from 'winston';
import { ConfigService } from '@nestjs/config';
import WinstonGelfTransporter from 'winston-gelf-transporter';

const buildLogMessage = (info: any): string => {
  let message = `${info.timestamp} ${info.level}: ${info.message}`;

  if (info.context) {
    message += ` context: ${JSON.stringify(info.context)}`;
  }
 
  if (info.stack) {
    message += ` stack: ${info.stack}`;
  }

  return message;
};

export const WinstonLoggerFactory = (configService: ConfigService) => {
  const transportsArray: any[] = [];
  
  // Add Graylog transport only if configured
  const graylogHost = configService.get('GRAYLOG_HOST');
  const graylogPort = configService.get('GRAYLOG_PORT');
  
  if (graylogHost && graylogPort) {
    transportsArray.push(
      new WinstonGelfTransporter({
        level: 'info',
        handleExceptions: false,
        host: graylogHost,
        port: parseInt(graylogPort as string, 10),
        protocol: 'udp',
        hostName: 'business-insights',
      }),
    );
  }

  // Always include console transport for development, or as fallback
  const nodeEnv = configService.get('NODE_ENV', 'development');
  if (nodeEnv === 'development' || !graylogHost) {
    transportsArray.push(
      new transports.Console({
        format: format.combine(
          format.colorize({ all: nodeEnv === 'development' }),
          format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss',
          }),
          format.printf(buildLogMessage),
        ),
      }),
    );
  }

  return {
    level: configService.get('logLevel', 'info'),
    transports: transportsArray,
  };
};
