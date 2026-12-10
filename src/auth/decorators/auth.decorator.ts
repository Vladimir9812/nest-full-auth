import { applyDecorators, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/__generated__/enums.js';

import { Roles } from '@/auth/decorators/roles.decorator.js';
import { AuthGuard } from '@/auth/guards/auth.guard.js';
import { RolesGuard } from '@/auth/guards/roles.guard.js';

export function Authorization(...roles: UserRole[]) {
	return roles.length > 0
		? applyDecorators(Roles(...roles), UseGuards(AuthGuard, RolesGuard))
		: applyDecorators(UseGuards(AuthGuard));
}
