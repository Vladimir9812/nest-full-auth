import {
	Body,
	Controller,
	HttpCode,
	HttpStatus,
	Param,
	Post,
	Query,
} from '@nestjs/common';
import { Recaptcha } from '@nestlab/google-recaptcha';

import { NewPasswordDto } from '@/auth/password-recovery/dto/new-password.dto.js';
import { ResetPasswordDto } from '@/auth/password-recovery/dto/reset-password.dto.js';

import { PasswordRecoveryService } from './password-recovery.service.js';

@Controller('auth/password-recovery')
export class PasswordRecoveryController {
	constructor(
		private readonly passwordRecoveryService: PasswordRecoveryService,
	) {}

	@Post('reset')
	@Recaptcha()
	@HttpCode(HttpStatus.OK)
	async resetPassword(@Body() dto: ResetPasswordDto) {
		return this.passwordRecoveryService.resetPassword(dto);
	}

	@Post('new')
	@Recaptcha()
	@HttpCode(HttpStatus.OK)
	async newPassword(
		@Body() dto: NewPasswordDto,
		@Query('token') token: string,
	) {
		return this.passwordRecoveryService.newPassword(dto, token);
	}
}
