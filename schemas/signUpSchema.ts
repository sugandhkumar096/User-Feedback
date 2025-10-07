import {z} from 'zod';
export const usernameValidation = z
.string()
.min(2, "Usename must be atleast 2 characters")
.max(20, "Username must be no more than 20 characters ")
.regex(/^[A-Za-z0-9_]+$/, "Username must not contain special character")

export const signUpSchema = z.object({
    username: usernameValidation,
    email: z.string().email({message:"invalid email address"}),
    password: z.string().min(6, {message: " password must be at least 6 characters"})
})