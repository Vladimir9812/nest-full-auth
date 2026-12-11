import { TypeUserInfo } from '@/auth/provider/services/types/user-info.types.js';

import { BaseOAuthService } from './base-oauth.service.js';
import { TypeProviderOptions } from './types/provider-options.types.js';

export interface GoogleProfile {
	aud: string;
	azp: string;
	email: string;
	email_verified: boolean;
	exp: number;
	family_name?: string;
	given_name: string;
	hd?: string;
	iat: number;
	iss: string;
	jti?: string;
	name: string;
	nbf: number;
	picture: string;
	sub: string;
}

export class GoogleProvider extends BaseOAuthService {
	constructor(options: TypeProviderOptions) {
		super({
			name: 'google',
			authorize_url: 'https://accounts.google.com/o/oauth2/v2/auth',
			access_url: 'https://oauth2.googleapis.com/token',
			profile_url: 'https://openidconnect.googleapis.com/v1/userinfo',
			scope: options.scope,
			client_id: options.client_id,
			client_secret: options.client_secret,
		});
	}

	async extractUserInfo(data: GoogleProfile): Promise<TypeUserInfo> {
		return super.extractUserInfo({
			email: data.email,
			name: data.name,
			picture: data.picture,
		});
	}
}
