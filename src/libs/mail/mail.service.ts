import { MailerService } from '@nestjs-modules/mailer/dist/mailer.service.js';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { render } from '@react-email/components';

import { ConfirmationTemplate } from '@/libs/mail/templates/confirmation.template.js';
import { ResetPasswordTemplate } from '@/libs/mail/templates/reset-password.template.js';
import { TwoFactorTemplate } from '@/libs/mail/templates/two-factor.template.js';

@Injectable()
export class MailService {
	constructor(
		private readonly mailerService: MailerService,
		private readonly configService: ConfigService,
	) {}

	async sendConfirmationEmail(email: string, token: string) {
		const domain = this.configService.getOrThrow<string>('ALLOWED_ORIGIN');
		const html = await render(ConfirmationTemplate({ domain, token }));
		return this.sendMail(email, 'Подтверждение почты', html);
	}

	async sendPasswordResetEmail(email: string, token: string) {
		const domain = this.configService.getOrThrow<string>('ALLOWED_ORIGIN');
		const html = await render(ResetPasswordTemplate({ domain, token }));
		return this.sendMail(email, 'Сброс пароля', html);
	}

	async sendTwoFactorTokenEmail(email: string, token: string) {
		const html = await render(TwoFactorTemplate({ token }));
		return this.sendMail(email, 'Подтверждение личности', html);
	}

	private sendMail(email: string, subject: string, html: string) {
		return this.mailerService.sendMail({
			to: email,
			subject,
			html,
		});
	}
}
