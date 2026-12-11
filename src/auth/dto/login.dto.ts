import {
	IsEmail,
	IsNotEmpty,
	IsOptional,
	IsString,
	MinLength,
} from 'class-validator';

export class LoginDto {
	@IsString({ message: 'Почта должно быть строкой' })
	@IsNotEmpty({ message: 'Почта обязательна для заполнения' })
	@IsEmail({}, { message: 'Некорректный формат почты' })
	email: string;

	@IsString({ message: 'Пароль должен быть строкой' })
	@IsNotEmpty({ message: 'Пароль обязателен для заполнения' })
	@MinLength(6, { message: 'Пароль должен содержать не менее 6 символов' })
	password: string;

	@IsOptional()
	@IsString()
	code: string;
}
