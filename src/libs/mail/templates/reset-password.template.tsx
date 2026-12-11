import { Html } from '@react-email/html';
import { Body, Heading, Link, Tailwind, Text } from '@react-email/components';
import React from "react";

interface ResetPasswordTemplateProps {
	domain: string;
	token: string;
}

export function ResetPasswordTemplate({
	domain,
	token,
}: ResetPasswordTemplateProps) {
	const resetLink = `${domain}/auth/new-password?token=${token}`;

	return (
		<Tailwind>
			<Html>
				<Body>
					<Heading>Сброс пароля</Heading>
					<Link href={resetLink}>Сбросить пароль</Link>
					<Text>Ссылка действительна в течение часа</Text>
				</Body>
			</Html>
		</Tailwind>
	);
}
