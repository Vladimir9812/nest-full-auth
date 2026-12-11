import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { TokenType } from '@prisma/__generated__/enums.js';
import { hash } from 'argon2';
import { v4 as uuidv4 } from 'uuid';

import { NewPasswordDto } from '@/auth/password-recovery/dto/new-password.dto.js';
import { ResetPasswordDto } from '@/auth/password-recovery/dto/reset-password.dto.js';
import { MailService } from '@/libs/mail/mail.service.js';
import { PrismaService } from '@/prisma/prisma.service.js';
import { UserService } from '@/user/user.service.js';

@Injectable()
export class PasswordRecoveryService {
	constructor(
		private readonly prismaService: PrismaService,
		private readonly mailService: MailService,
		private readonly userService: UserService,
	) {}

	async resetPassword(dto: ResetPasswordDto) {
		const existingUser = await this.userService.findByEmail(dto.email);

		if (!existingUser) {
			throw new NotFoundException(
				'Пользователь с указанным адресом почты не найден',
			);
		}

		const passwordResetToken = await this.generatePasswordResetToken(
			existingUser.email,
		);

		await this.mailService.sendPasswordResetEmail(
			passwordResetToken.email,
			passwordResetToken.token,
		);
	}

	async newPassword(dto: NewPasswordDto, token: string) {
		const existingToken = await this.prismaService.token.findUnique({
			where: { token, type: TokenType.PASSWORD_RESET },
		});

		if (!existingToken) {
			throw new NotFoundException('Токен подтверждения не найден');
		}

		const hasExpired = new Date(existingToken.expiresIn) < new Date();

		if (hasExpired) {
			throw new BadRequestException('Токен подтверждения истек');
		}

		const existingUser = await this.userService.findByEmail(
			existingToken.email,
		);

		if (!existingUser) {
			throw new NotFoundException(
				'Пользователь с указанным адресом почты не найден',
			);
		}

		await this.prismaService.user.update({
			where: { id: existingUser.id },
			data: { password: await hash(dto.password) },
		});

		await this.prismaService.token.delete({
			where: {
				id: existingToken.id,
				type: TokenType.PASSWORD_RESET,
			},
		});

		return true;
	}

	private async generatePasswordResetToken(email: string) {
		const token = uuidv4();
		const expiresIn = new Date(new Date().getTime() + 3600 * 1000);

		const existingToken = await this.prismaService.token.findFirst({
			where: { email, type: TokenType.PASSWORD_RESET },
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
				type: TokenType.PASSWORD_RESET,
			},
		});
	}
}
