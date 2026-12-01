import dbConnect from "@/lib/dbConnect";
import userModel from "@/models/user";
import bycrypt from "bcryptjs";

import { sendVerificaationMail } from "@/helpers/sendVerificationEmail";
import { success } from "zod";

export async function POST(req: Request) {
    await dbConnect();

    try {
        const {username, password, email} = await req.json()

        const existingUserVerifiedByUsername = await userModel.findOne({
            username,
            isVerified: true
        })

        if(existingUserVerifiedByUsername){
            return Response.json({
                success: false,
                message: "Username is already taken"
            }, {status: 400})
        }

        const existingUserByEmail = await userModel.findOne({email})

        const otp = Math.floor((Math.random() * 900000) + 100000).toString()

        if(existingUserByEmail){
            if(existingUserByEmail.isVerified){
                return Response.json({
                    success: false,
                    message: "User with this email already exists and is verified"
                }, {status: 400})
            }
            else{
                const hashedPassword = await bycrypt.hash(password, 10)
                existingUserByEmail.password = hashedPassword
                existingUserByEmail.verifyCode = otp
                existingUserByEmail.verifyCodeExpires = new Date(Date.now() + 3600000) // 1 hour from now
                await existingUserByEmail.save()
            }
        }
        else{
            const hashedPassword = await bycrypt.hash(password, 10)
            const expiryDate = new Date()
            expiryDate.setHours(expiryDate.getHours() + 1)

            const newUser = new userModel({
                username,
                email,
                password: hashedPassword,
                verifyCode: otp,
                verifyCodeExpires: expiryDate,
                isVerified: false,
                isAcceptingMessages: true,
                messages: []
            })

            await newUser.save()

            // Send verification email
            const emailResponse = await sendVerificaationMail(email, username, otp)
            if(!emailResponse.success){
                return Response.json({
                    success: false,
                    message: emailResponse.message
                }, {status: 500})
            }

            return Response.json({
                success: true,
                message: "User registered successfully. Please verify your email."
            }, {status: 201})

        }

    } catch (error) {
        console.error("Error in registering user", error);
        return Response.json(
            {
                success: false,
                message: 'Error in registering user'
            },
            {
                status: 500
            }
        )
    }
}