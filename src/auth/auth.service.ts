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
import { UserService } from '@/user/user.service.js';

@Injectable()
export class AuthService {
	constructor(
		private readonly userService: UserService,
		private readonly configService: ConfigService,
	) {}

	async register(req: Request, dto: RegisterDto) {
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

		return this.saveSession(req, newUser);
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

	private async saveSession(req: Request, user: User) {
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
