import {NextAuthOptions} from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bycrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/user";

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            id: "credientials",
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "text" },
                password: { label: "Password", type: "password" },
            },

            async authorize(credentials: any): Promise<any> {
                await dbConnect();
                try{
                    const user = await UserModel.findOne({ 
                        $or: [
                            { email: credentials.identifier },
                            { username: credentials.identifier }
                        ]
                    })

                    if(!user) throw new Error("User not found");

                    if(!user.isVerified) throw new Error("Please verify your email before logging in");

                    const isPasswordCorret = await bycrypt.compare(credentials.password, user.password)
                    if(isPasswordCorret){
                        return user
                    } else{
                        throw new Error('Incorrect Password')
                    }

                }
                catch(err: any){
                    throw new Error(err); 
                }
            }
        })
    ],

    callbacks: {
        async jwt({ token, user}) {
            if(user){
                token._id = user._id?.toString()
                token.isVerified = user.isVerified
                token.isAcceotingMessages = user.isAcceptingMessage
                token.username = user.username
            }
            return token
        },
        async session({ session, token }) {
            if(token){
                session.user._id = token._id
                session.user.isVerified = token.isVerified
                session.user.isAcceptingMessage = token.isAcceptingMessage
                session.user.username = token.username
            }
            return session
        }
    },

    pages: {
        signIn: '/sign-in'
    },

    session: {
        strategy: "jwt"
    },

    secret: process.env.NEXTAUTH_SECRET
}