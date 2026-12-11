import {
	Body,
	Controller,
	HttpCode,
	HttpStatus,
	Post,
	Req,
} from '@nestjs/common';
import { type Request } from 'express';

import { ConfirmationDto } from '@/auth/email-confirmation/dto/confirmation.dto.js';

import { EmailConfirmationService } from './email-confirmation.service.js';

@Controller('')
export class EmailConfirmationController {
	constructor(
		private readonly emailConfirmationService: EmailConfirmationService,
	) {}

	@Post('auth/email-confirmation')
	@HttpCode(HttpStatus.OK)
	async newVerification(@Req() req: Request, @Body() dto: ConfirmationDto) {
		return this.emailConfirmationService.newVerification(req, dto);
	}
}
