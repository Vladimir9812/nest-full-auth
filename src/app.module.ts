import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { ProviderModule } from '@/auth/provider/provider.module.js';

import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UserModule } from './user/user.module.js';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		PrismaModule,
		AuthModule,
		UserModule,
		ProviderModule,
	],
})
export class AppModule {}
