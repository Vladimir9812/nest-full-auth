import { Html } from '@react-email/html';
import { Body, Heading, Link, Tailwind, Text } from '@react-email/components';
import React from "react";

interface ConfirmationTemplateProps {
	domain: string;
	token: string;
}

export function ConfirmationTemplate({
	domain,
	token,
}: ConfirmationTemplateProps) {
	const confirmLink = `${domain}/auth/new-verification?token=${token}`;

	return (
		<Tailwind>
			<Html>
				<Body>
					<Heading>Подтверждение почты</Heading>
					<Link href={confirmLink}>Подтвердить почту</Link>
					<Text>Ссылка действительна в течение часа</Text>
				</Body>
			</Html>
		</Tailwind>
	);
}
