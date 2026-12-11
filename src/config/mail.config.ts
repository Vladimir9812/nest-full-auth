import { ResendTransport } from '@nestjs-modules/mailer/dist/index.js';
import { MailerOptions } from '@nestjs-modules/mailer/dist/interfaces/mailer-options.interface.js';
import { ConfigService } from '@nestjs/config';

export const getMailConfig = async (
	configService: ConfigService,
): Promise<MailerOptions> => ({
	transport: new ResendTransport({
		apiKey: configService.getOrThrow<string>('RESEND_API_KEY'),
	}),
	defaults: { from: 'Full Auth Project <noreply@resend.dev>' },
});
