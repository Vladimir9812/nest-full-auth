import { IsEmail, IsNotEmpty } from 'class-validator';

export class ResetPasswordDto {
	@IsEmail({}, { message: 'Введите корректный адрес почты' })
	@IsNotEmpty({ message: 'Поле email не может быть пустым' })
	email: string;
}
