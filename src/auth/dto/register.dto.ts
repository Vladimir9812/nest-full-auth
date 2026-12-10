import {
	IsEmail,
	IsNotEmpty,
	IsString,
	MinLength,
	Validate,
} from 'class-validator';

import { IsPasswordMatchingConstraint } from '@/libs/decorators/is-passwords-matching.decorator.js';

export class RegisterDto {
	@IsString({ message: 'Имя должно быть строкой' })
	@IsNotEmpty({ message: 'Имя обязательно для заполнения' })
	name: string;

	@IsString({ message: 'Почта должно быть строкой' })
	@IsNotEmpty({ message: 'Почта обязательна для заполнения' })
	@IsEmail({}, { message: 'Некорректный формат почты' })
	email: string;

	@IsString({ message: 'Пароль должен быть строкой' })
	@IsNotEmpty({ message: 'Пароль обязателен для заполнения' })
	@MinLength(6, { message: 'Пароль должен содержать не менее 6 символов' })
	password: string;

	@IsString({ message: 'Пароль подтверждения должен быть строкой' })
	@IsNotEmpty({ message: 'Пароль подтверждения обязателен для заполнения' })
	@MinLength(6, {
		message: 'Пароль подтверждения должен содержать не менее 6 символов',
	})
	@Validate(IsPasswordMatchingConstraint, {
		message: 'Пароли не совпадают',
	})
	passwordRepeat: string;
}
