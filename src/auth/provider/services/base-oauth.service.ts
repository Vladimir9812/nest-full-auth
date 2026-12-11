import {
	BadRequestException,
	Injectable,
	UnauthorizedException,
} from '@nestjs/common';

import { type TypeBaseProviderOptions } from './types/base-provider-options.types.js';
import { type TypeUserInfo } from './types/user-info.types.js';

@Injectable()
export class BaseOAuthService {
	private BASE_URL: string;

	constructor(private readonly options: TypeBaseProviderOptions) {}

	protected async extractUserInfo(data: any): Promise<TypeUserInfo> {
		return {
			...data,
			provider: this.options.name,
		};
	}

	getAuthUrl() {
		const query = new URLSearchParams({
			response_type: 'code',
			client_id: this.options.client_id,
			redirect_uri: this.getRedirectUrl(),
			scope: (this.options.scope ?? []).join(' '),
			access_type: 'offline',
			prompt: 'select_account',
		});

		return `${this.options.authorize_url}?${query}`;
	}

	async findUserByCode(code: string): Promise<TypeUserInfo> {
		const clientId = this.options.client_id;
		const clientSecret = this.options.client_secret;

		const tokenQuery = new URLSearchParams({
			client_id: clientId,
			client_secret: clientSecret,
			code,
			redirect_uri: this.getRedirectUrl(),
			grant_type: 'authorization_code',
		});

		const tokenRequest = await fetch(this.options.access_url, {
			method: 'POST',
			body: tokenQuery,
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded',
				Accept: 'application/json',
			},
		});

		if (!tokenRequest.ok) {
			throw new BadRequestException(
				'Не удалось получить пользователя ' + this.options.profile_url,
			);
		}

		const tokens = await tokenRequest.json();

		if (!tokens.access_token) {
			throw new BadRequestException(
				'Убедитесь что код авторизации действителен',
			);
		}

		const userRequest = await fetch(this.options.profile_url, {
			headers: {
				Authorization: `Bearer ${tokens.access_token}`,
			},
		});

		if (!userRequest.ok) {
			throw new UnauthorizedException(
				'Не удалось получить пользователя. Проверьте правильность токена доступа',
			);
		}

		const user = await userRequest.json();
		const userData = await this.extractUserInfo(user);

		return {
			...userData,
			access_token: tokens.access_token,
			refresh_token: tokens.refresh_token,
			expires_at: tokens.expires_at || tokens.expires_in,
			provider: this.options.name,
		};
	}

	getRedirectUrl() {
		return `${this.BASE_URL}/auth/oauth/callback/${this.options.name}`;
	}

	set baseUrl(value: string) {
		this.BASE_URL = value;
	}

	get name() {
		return this.options.name;
	}

	get accessUrl() {
		return this.options.access_url;
	}

	get profileUrl() {
		return this.options.profile_url;
	}

	get scope() {
		return this.options.scope;
	}
}
