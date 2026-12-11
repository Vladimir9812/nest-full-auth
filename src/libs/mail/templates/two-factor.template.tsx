import { Html } from '@react-email/html';
import { Body, Heading, Tailwind, Text } from '@react-email/components';
import React from "react";

interface TwoFactorTemplate {
	token: string;
}

export function TwoFactorTemplate({
	token,
}: TwoFactorTemplate) {
	return (
		<Tailwind>
			<Html>
				<Body>
					<Heading>Двухфакторная аутентификация</Heading>
					<Text>Ваш код: <strong>{token}</strong></Text>
				</Body>
			</Html>
		</Tailwind>
	);
}
