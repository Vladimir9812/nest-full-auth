import { TypeUserInfo } from '@/auth/provider/services/types/user-info.types.js';

import { BaseOAuthService } from './base-oauth.service.js';
import { TypeProviderOptions } from './types/provider-options.types.js';

export interface YandexProfile {
	id: string;
	login: string;
	client_id: string;
	default_email?: string;
	emails?: string[];
	default_avatar_id?: string;
	is_avatar_empty?: boolean;
	birthday?: string | null;
	first_name?: string;
	last_name?: string;
	display_name?: string;
	real_name?: string;
	sex?: 'male' | 'female' | null;
	default_phone?: { id: number; number: string };
}

export class YandexProvider extends BaseOAuthService {
	constructor(options: TypeProviderOptions) {
		super({
			name: 'yandex',
			authorize_url: 'https://oauth.yandex.ru/authorize',
			access_url: 'https://oauth.yandex.ru/token',
			profile_url: 'https://login.yandex.ru/info?format=json',
			scope: options.scope,
			client_id: options.client_id,
			client_secret: options.client_secret,
		});
	}

	async extractUserInfo(data: YandexProfile): Promise<TypeUserInfo> {
		return super.extractUserInfo({
			email: data.emails?.[0],
			name: data.display_name,
			picture: data.default_avatar_id
				? `https://avatars.yandex.net/get-yapic/${data.default_avatar_id}/islands-200`
				: undefined,
		});
	}
}
