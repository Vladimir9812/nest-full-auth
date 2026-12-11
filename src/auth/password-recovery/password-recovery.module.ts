import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GoogleRecaptchaModule } from '@nestlab/google-recaptcha';

import { getRecaptchaConfig } from '@/config/recaptcha.config.js';
import { MailService } from '@/libs/mail/mail.service.js';
import { UserService } from '@/user/user.service.js';

import { PasswordRecoveryController } from './password-recovery.controller.js';
import { PasswordRecoveryService } from './password-recovery.service.js';

@Module({
	imports: [
		GoogleRecaptchaModule.forRootAsync({
			imports: [ConfigModule],
			useFactory: getRecaptchaConfig,
			inject: [ConfigService],
		}),
	],
	controllers: [PasswordRecoveryController],
	providers: [PasswordRecoveryService, UserService, MailService],
})
export class PasswordRecoveryModule {}
