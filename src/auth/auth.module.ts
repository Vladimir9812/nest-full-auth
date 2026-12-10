import { Module } from '@nestjs/common';

import { UserService } from '@/user/user.service.js';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
	controllers: [AuthController],
	providers: [AuthService, UserService],
})
export class AuthModule {}
