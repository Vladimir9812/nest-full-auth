import {
	ConflictException,
	Injectable,
	InternalServerErrorException,
	NotFoundException,
	UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { User } from '@prisma/__generated__/client.js';
import { AuthMethod } from '@prisma/__generated__/enums.js';
import { verify } from 'argon2';
import { Request, Response } from 'express';

import { LoginDto } from '@/auth/dto/login.dto.js';
import { RegisterDto } from '@/auth/dto/register.dto.js';
import { EmailConfirmationService } from '@/auth/email-confirmation/email-confirmation.service.js';
import { ProviderService } from '@/auth/provider/provider.service.js';
import { TwoFactorAuthService } from '@/auth/two-factor-auth/two-factor-auth.service.js';
import { PrismaService } from '@/prisma/prisma.service.js';
import { UserService } from '@/user/user.service.js';

@Injectable()
export class AuthService {
	constructor(
		private readonly prismaService: PrismaService,
		private readonly userService: UserService,
		private readonly configService: ConfigService,
		private readonly providerService: ProviderService,
		private readonly emailConfirmationService: EmailConfirmationService,
		private readonly twoFactorAuthService: TwoFactorAuthService,
	) {}

	async register(_: Request, dto: RegisterDto) {
		const isExists = await this.userService.findByEmail(dto.email);

		if (isExists) {
			throw new ConflictException('Пользователь с таким email уже существует');
		}

		const newUser = await this.userService.create(
			dto.email,
			dto.password,
			dto.name,
			'',
			AuthMethod.CREDENTIALS,
			false,
		);

		await this.emailConfirmationService.sendVerificationToken(newUser);

		return {
			message:
				'Вы успешно зарегистрировались. Подтвердите email. Сообщение было отправлено',
		};
	}

	async login(req: Request, dto: LoginDto) {
		const user = await this.userService.findByEmail(dto.email);

		if (!user || !user.password) {
			throw new NotFoundException('Пользователь не найден');
		}

		const isValidPassword = await verify(user.password, dto.password);

		if (!isValidPassword) {
			throw new UnauthorizedException('Неверный пароль');
		}

		if (!user.isVerified) {
			await this.emailConfirmationService.sendVerificationToken(user);
			throw new UnauthorizedException('Ваш email не подтвержден');
		}

		if (user.isTwoFactorEnabled) {
			if (!dto.code) {
				await this.twoFactorAuthService.sendTwoFactorToken(user);

				return { message: 'Проверьте почту. Требуется код' };
			}
		}

		await this.twoFactorAuthService.validateTwoFactorToken(
			user.email,
			dto.code,
		);

		return this.saveSession(req, user);
	}

	async extractProfileFromCode(req: Request, provider: string, code: string) {
		const providerInstance = this.providerService.findByService(provider);
		const profile = await providerInstance?.findUserByCode(code)!;

		const account = await this.prismaService.account.findFirst({
			where: {
				id: profile?.id,
				provider: profile?.provider,
			},
		});

		let user = account?.userId
			? await this.userService.findById(account.userId)
			: null;

		if (user) {
			return this.saveSession(req, user);
		}

		user = await this.userService.create(
			profile.email,
			'',
			profile.name,
			profile?.picture,
			AuthMethod[profile.provider.toUpperCase() as AuthMethod],
			true,
		);

		if (!account) {
			await this.prismaService.account.create({
				data: {
					userId: user.id,
					type: 'oauth',
					provider: profile.provider,
					accessToken: profile.access_token,
					refreshToken: profile.refresh_token,
					expiresAt: profile.expires_at!,
				},
			});
		}

		return this.saveSession(req, user);
	}

	async logout(req: Request, res: Response): Promise<void> {
		return new Promise((resolve, reject) => {
			req.session.destroy(err => {
				if (err) {
					reject(
						new InternalServerErrorException('Не удалось завершить сессию'),
					);
				}
				res.clearCookie(this.configService.getOrThrow<string>('SESSION_NAME'));
				resolve();
			});
		});
	}

	async saveSession(req: Request, user: User) {
		return new Promise((resolve, reject) => {
			req.session.userId = user.id;

			req.session.save(err => {
				if (err) {
					return reject(
						new InternalServerErrorException('Не удалось сохранить сессию'),
					);
				}

				resolve({ user });
			});
		});
	}
}
