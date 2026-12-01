import { resend } from "@/lib/resend";
import VerificationEmail from "../../emails/verificationsEmail";
import { ApiResponse } from "@/types/apiResponse";
import { success } from "zod";

export async function sendVerificaationMail(
    email: string,
    username: string,
    verifycode: string
): Promise<ApiResponse> {
    try {
        await resend.emails.send({
            from: 'you@example.com',
            to: 'user@gmail.com',
            subject: 'hello world',
            react: VerificationEmail({
                username, otp: verifycode
            })
        });
        return{success: true, message: "Verification emailn send successfully"}
    } catch (emailError) {
        console.error("Error on sending verification email", emailError)
        return{success: false, message: "Failed to send verification email"}
    }
}