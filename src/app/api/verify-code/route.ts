import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/user";
import { success, z } from "zod";
import {verifySchema} from "@/schemas/verifySchema"

export async function POST(req:Request) {
    await dbConnect()
    try {
        const {username, code} = await req.json()
        // validate with zod
        const result = verifySchema.safeParse({code})
        if (!result.success) {
            return Response.json({
                success: false,
                message: result.error.issues[0].message
            }, { status: 400 });
        }
        const otp = result.data.code;

        const decodeUsername = decodeURIComponent(username)
        const user = await UserModel.findOne({username: decodeUsername})
        if(!user){
            return Response.json(
                {
                    success: false,
                    message: 'User not found'
                },
                {status: 500}
            )
        }

        const isOtpValid = user.verifyCode === otp
        const isCodeNotExpire = new Date(user.verifyCodeExpires) > new Date()

        if(isOtpValid && isCodeNotExpire){
            user.isVerified = true
            await user.save()

            return Response.json(
                {
                    success: true,
                    message: 'Account verified successfully'
                },
                {status: 200}
            )
        }
        else if(!isCodeNotExpire){
            return Response.json(
                {
                    success: false,
                    message: 'Verification code had been expired, please signup again to get a new code'
                },
                {status: 400}
            )
        }
        else{
            return Response.json(
                {
                    success: false,
                    message: 'Incorrect verificatoion code'
                },
                {status: 400}
            )
        }
        
    } catch (error) {
        console.error("Error verifyign the user")
        Response.json(
            {
                success: false,
                message: 'Error verifyign the user'
            },
            {status: 500}
        )
    }
}