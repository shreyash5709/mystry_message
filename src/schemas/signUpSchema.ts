import {z} from "zod";

export const userValidation = z
.string()
.min(2, "Username must be at least 2 characters long")
.max(20, "Username must be no more than 20 characters long")
.regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")

export const signUpSchema = z.object({
    username: userValidation,
    email: z.string().email({message: 'Invalid email address'}),
    password: z.string().min(6, {message: 'password must be atleast 6 charcters'})
})