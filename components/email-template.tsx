import * as React from 'react';

interface EmailTemplateProps {
    firstName: string;
    url: string;
}

export const EmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({
    firstName,
    url
}) => (
    <div>
        <h1>Welcome, {firstName}!</h1>
        <p>
            To verify your email address, please click the link below:
        </p>
        <a href={url}>Verify Email</a>
    </div>
);
