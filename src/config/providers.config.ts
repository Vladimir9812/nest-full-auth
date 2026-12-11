import { ConfigService } from '@nestjs/config';

import { GoogleProvider } from '@/auth/provider/services/google.provider.js';
import { TypeOptions } from '@/auth/provider/services/provider.constants.js';
import { YandexProvider } from '@/auth/provider/services/yandex.provider.js';

export const getProvidersConfig = async (
	configService: ConfigService,
): Promise<TypeOptions> => ({
	baseUrl: configService.getOrThrow<string>('APPLICATION_URL'),
	services: [
		new GoogleProvider({
			client_id: configService.getOrThrow<string>('GOOGLE_CLIENT_ID'),
			client_secret: configService.getOrThrow<string>('GOOGLE_CLIENT_SECRET'),
			scope: ['email', 'profile'],
		}),
		new YandexProvider({
			client_id: configService.getOrThrow<string>('YANDEX_CLIENT_ID'),
			client_secret: configService.getOrThrow<string>('YANDEX_CLIENT_SECRET'),
			scope: ['login:email', 'login:avatar', 'login:info'],
		}),
	],
});
