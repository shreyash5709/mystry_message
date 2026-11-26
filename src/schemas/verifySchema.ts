import {z} from "zod";

export const veryfySchema = z.object({
    code: z.string().length(6, 'validation code mudt be 6 digit')
})