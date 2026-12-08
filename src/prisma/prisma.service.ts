import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/__generated__/client.js';

@Injectable()
export class PrismaService
	extends PrismaClient
	implements OnModuleInit, OnModuleDestroy
{
	// constructor() {
	// 	// const adapter = new PrismaPg({
	// 	// 	connectionString: process.env.POSTGRES_URI,
	// 	// });
	//
	// 	// super({ adapter });
	// }

	async onModuleInit() {
		await this.$connect();
	}

	async onModuleDestroy() {
		await this.$disconnect();
	}
}
