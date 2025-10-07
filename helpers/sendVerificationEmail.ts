import { getResend } from "../lib/resend";
import VerificationEmail from "../../../emails/VerificationEmail";
import {
    ApiResponse
} from "../types/ApiResponse";

export async function sendVerificationEmail(
    email: string,
    username: string,
    verifyCode: string
): Promise<ApiResponse> {
    try {
        const resend = getResend();
        if (!resend) {
            console.error("RESEND_API_KEY is not set. Skipping email send.");
            return { success: false, message: 'Email service not configured' };
        }

        const fromAddress = process.env.EMAIL_FROM || 'onboarding@resend.dev';
        await resend.emails.send({
            from: fromAddress,
            to: [email],
            subject: 'Mystry message | Verification code',
            react: VerificationEmail({
                username,
                otp: verifyCode
            }),


        });
        return { success: true, message: 'verification email sent successfully' }
    } catch (emailError) {
        const message = (emailError as Error)?.message || 'failed to send verification email';
        console.error("Error sending verification email", emailError)
        return { success: false, message }

    }

}


