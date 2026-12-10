import { Controller, Get, HttpCode, HttpStatus, Param } from '@nestjs/common';
import { User, UserRole } from '@prisma/__generated__/client.js';

import { Authorization } from '@/auth/decorators/auth.decorator.js';
import { Authorized } from '@/auth/decorators/authorized.decorator.js';

import { UserService } from './user.service.js';

@Controller('users')
export class UserController {
	constructor(private readonly userService: UserService) {}

	@Get('profile')
	@HttpCode(HttpStatus.OK)
	@Authorization(UserRole.ADMIN)
	async findProfile(@Authorized('id') userId: string): Promise<User> {
		return this.userService.findById(userId);
	}

	@Get('by-id/:id')
	@HttpCode(HttpStatus.OK)
	@Authorization(UserRole.ADMIN)
	async findById(@Param('id') id: string): Promise<User> {
		return this.userService.findById(id);
	}
}
