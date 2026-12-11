import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GoogleRecaptchaModule } from '@nestlab/google-recaptcha';

import { EmailConfirmationModule } from '@/auth/email-confirmation/email-confirmation.module.js';
import { ProviderModule } from '@/auth/provider/provider.module.js';
import { TwoFactorAuthService } from '@/auth/two-factor-auth/two-factor-auth.service.js';
import { getProvidersConfig } from '@/config/providers.config.js';
import { getRecaptchaConfig } from '@/config/recaptcha.config.js';
import { MailService } from '@/libs/mail/mail.service.js';
import { UserService } from '@/user/user.service.js';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
	imports: [
		ProviderModule.registerAsync({
			imports: [ConfigModule],
			useFactory: getProvidersConfig,
			inject: [ConfigService],
		}),
		GoogleRecaptchaModule.forRootAsync({
			imports: [ConfigModule],
			useFactory: getRecaptchaConfig,
			inject: [ConfigService],
		}),
		forwardRef(() => EmailConfirmationModule),
	],
	controllers: [AuthController],
	providers: [AuthService, UserService, MailService, TwoFactorAuthService],
	exports: [AuthService],
})
export class AuthModule {}
