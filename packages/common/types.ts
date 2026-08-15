import { z } from "zod";

export const UserSignupSchema = z.object ({
    name : z.string().min(2 , {message : "The name is at least 8 charecter"}),
    username : z.string().email({message: "Invalid email"}),
    password: z.string().min(4 , {message : "The password must be atleast 4 charecter"} ),
    photo:z.string().optional(),
});

export const UserSigninSchema = z.object({
    username : z.string().email({message: "Invalid email"}),
    password: z.string().min(4 , {message : "The password must be atleast 4 charecter"} )
});


export const CreateRoomSchema = z.object({
    title: z.string().min(1, { message: "Title is required" }),
})

export const JoinRoomSchema = z.object({
    joinCode : z.string().min(6),
})


