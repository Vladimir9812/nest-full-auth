import { MailerModule } from '@nestjs-modules/mailer/dist/mailer.module.js';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { getMailConfig } from '@/config/mail.config.js';

import { MailService } from './mail.service.js';

@Module({
	imports: [
		MailerModule.forRootAsync({
			imports: [ConfigModule],
			useFactory: getMailConfig,
			inject: [ConfigService],
		}),
	],
	providers: [MailService],
})
export class MailModule {}
