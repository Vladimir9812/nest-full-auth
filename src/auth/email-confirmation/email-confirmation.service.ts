import {
	BadRequestException,
	forwardRef,
	Inject,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { User } from '@prisma/__generated__/client.js';
import { TokenType } from '@prisma/__generated__/enums.js';
import { type Request } from 'express';
import { v4 as uuidv4 } from 'uuid';

import { AuthService } from '@/auth/auth.service.js';
import { ConfirmationDto } from '@/auth/email-confirmation/dto/confirmation.dto.js';
import { MailService } from '@/libs/mail/mail.service.js';
import { PrismaService } from '@/prisma/prisma.service.js';
import { UserService } from '@/user/user.service.js';

type WrapperType<T> = T;

@Injectable()
export class EmailConfirmationService {
	constructor(
		private readonly prismaService: PrismaService,
		private readonly mailService: MailService,
		private readonly userService: UserService,
		@Inject(forwardRef(() => AuthService))
		private readonly authService: WrapperType<AuthService>,
	) {}

	async newVerification(req: Request, dto: ConfirmationDto) {
		const existingToken = await this.prismaService.token.findUnique({
			where: { token: dto.token, type: TokenType.VERIFICATION },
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
			data: { isVerified: true },
		});

		await this.prismaService.token.delete({
			where: {
				id: existingToken.id,
				type: TokenType.VERIFICATION,
			},
		});

		return this.authService.saveSession(req, existingUser);
	}

	async sendVerificationToken(user: User) {
		const verificationToken = await this.generateVerificationToken(user.email);

		await this.mailService.sendConfirmationEmail(
			verificationToken.email,
			verificationToken.token,
		);

		return true;
	}

	private async generateVerificationToken(email: string) {
		const token = uuidv4();
		const expiresIn = new Date(new Date().getTime() + 3600 * 1000);

		const existingToken = await this.prismaService.token.findFirst({
			where: { email, type: TokenType.VERIFICATION },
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
				type: TokenType.VERIFICATION,
			},
		});
	}
}
