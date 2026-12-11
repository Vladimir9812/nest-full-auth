import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { EmailConfirmationModule } from '@/auth/email-confirmation/email-confirmation.module.js';
import { PasswordRecoveryModule } from '@/auth/password-recovery/password-recovery.module.js';
import { ProviderModule } from '@/auth/provider/provider.module.js';
import { TwoFactorAuthModule } from '@/auth/two-factor-auth/two-factor-auth.module.js';
import { MailModule } from '@/libs/mail/mail.module.js';

import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UserModule } from './user/user.module.js';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		PrismaModule,
		AuthModule,
		UserModule,
		ProviderModule,
		MailModule,
		EmailConfirmationModule,
		PasswordRecoveryModule,
		TwoFactorAuthModule,
	],
})
export class AppModule {}
