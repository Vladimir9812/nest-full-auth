import {
	ValidationArguments,
	ValidatorConstraint,
	ValidatorConstraintInterface,
} from 'class-validator';

import { RegisterDto } from '@/auth/dto/register.dto.js';

@ValidatorConstraint({ name: 'isPasswordsMatching', async: false })
export class IsPasswordMatchingConstraint implements ValidatorConstraintInterface {
	validate(
		value: string,
		args?: ValidationArguments,
	): Promise<boolean> | boolean {
		const obj = args?.object as RegisterDto;
		return obj.password === value;
	}

	defaultMessage(_?: ValidationArguments): string {
		return 'Пароли не совпадают';
	}
}
