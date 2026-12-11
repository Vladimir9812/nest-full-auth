import { forwardRef, Module } from '@nestjs/common';

import { AuthModule } from '@/auth/auth.module.js';
import { MailModule } from '@/libs/mail/mail.module.js';
import { MailService } from '@/libs/mail/mail.service.js';
import { UserService } from '@/user/user.service.js';

import { EmailConfirmationController } from './email-confirmation.controller.js';
import { EmailConfirmationService } from './email-confirmation.service.js';

@Module({
	imports: [MailModule, forwardRef(() => AuthModule)],
	controllers: [EmailConfirmationController],
	providers: [EmailConfirmationService, UserService, MailService],
	exports: [EmailConfirmationService],
})
export class EmailConfirmationModule {}
