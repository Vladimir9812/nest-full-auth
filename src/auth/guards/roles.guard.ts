import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/__generated__/enums.js';

import { ROLES_KEY } from '@/auth/decorators/roles.decorator.js';

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		// Получение метаданных
		const roles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
			context.getHandler(),
			context.getClass(),
		]);

		const request = context.switchToHttp().getRequest();

		if (!roles) return true;

		if (!roles.includes(request.user.role)) {
			throw new ForbiddenException('Недостаточно прав');
		}

		return true;
	}
}
