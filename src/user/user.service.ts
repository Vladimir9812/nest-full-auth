import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthMethod } from '@prisma/__generated__/enums.js';
import { hash } from 'argon2';

import { PrismaService } from '@/prisma/prisma.service.js';

@Injectable()
export class UserService {
	constructor(private readonly prismaService: PrismaService) {}

	async findById(id: string) {
		const user = await this.prismaService.user.findUnique({
			where: { id },
			include: { accounts: true },
		});

		if (!user) {
			throw new NotFoundException('Пользователь не найден');
		}

		return user;
	}

	async findByEmail(email: string) {
		return this.prismaService.user.findUnique({
			where: { email },
			include: { accounts: true },
		});
	}

	async create(
		email: string,
		password: string,
		displayName: string,
		picture: string,
		method: AuthMethod,
		isVerified: boolean,
	) {
		return this.prismaService.user.create({
			data: {
				email,
				password: password ? await hash(password) : '',
				displayName,
				picture,
				method,
				isVerified,
			},
			include: {
				accounts: true,
			},
		});
	}
}
