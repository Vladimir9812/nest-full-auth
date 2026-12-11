import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { User } from '@prisma/__generated__/client.js';
import { TokenType } from '@prisma/__generated__/enums.js';

import { MailService } from '@/libs/mail/mail.service.js';
import { PrismaService } from '@/prisma/prisma.service.js';

@Injectable()
export class TwoFactorAuthService {
	constructor(
		private readonly prismaService: PrismaService,
		private readonly mailService: MailService,
	) {}

	async validateTwoFactorToken(email: string, code: string) {
		const existingToken = await this.prismaService.token.findFirst({
			where: { email, type: TokenType.TWO_FACTOR },
		});

		if (!existingToken) {
			throw new NotFoundException(
				'Токен двухфакторной аутентификации не найден',
			);
		}

		if (existingToken.token !== code) {
			throw new BadRequestException('Неверный код');
		}

		const hasExpired = new Date(existingToken.expiresIn) < new Date();

		if (hasExpired) {
			throw new BadRequestException('Токен двухфакторной аутентификации истек');
		}

		await this.prismaService.token.delete({
			where: {
				id: existingToken.id,
				type: TokenType.TWO_FACTOR,
			},
		});

		return true;
	}

	async sendTwoFactorToken(user: User) {
		const twoFactorToken = await this.generateTwoFactorToken(user.email);

		await this.mailService.sendTwoFactorTokenEmail(
			twoFactorToken.email,
			twoFactorToken.token,
		);

		return true;
	}

	private async generateTwoFactorToken(email: string) {
		const token = Math.floor(Math.random() * 1000000 + 100000).toString();
		const expiresIn = new Date(new Date().getTime() + 300000);

		const existingToken = await this.prismaService.token.findFirst({
			where: { email, type: TokenType.TWO_FACTOR },
		});

		if (existingToken) {
			await this.prismaService.token.delete({
				where: { id: existingToken.id },
			});
		}

		return this.prismaService.token.create({
			data: {
				email,
				token,
				expiresIn,
				type: TokenType.TWO_FACTOR,
			},
		});
	}
}
