import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/user";
import { Message } from "@/models/user";

export async function POST(req: Request) {
    await dbConnect()

    const {username, content} = await req.json()
    try {
        const user = await UserModel.findOne({username})
        if (!user){
            return Response.json(
                {
                    status: false,
                    message: "User not found!"
                },
                {status: 404}
            )
        }

        // is user accepting message
        if(!user.isAcceptingMessages){
            return Response.json(
                {
                    status: false,
                    message: "User not accepting the messages!"
                },
                {status: 403}
            )
        }

        const newMessage = {content, createdAt: new Date()}
        user.messages.push(newMessage as Message)
        await user.save()

        return Response.json(
            {
                status: true,
                message: "Message send successfully!"
            },
            {status: 404}
        )

    } catch (error) {
        console.log("Error on adding messages: ", error)
        return Response.json(
            {
                status: false,
                message: "Internal server error!"
            },
            {status: 500}
        )
    }

}