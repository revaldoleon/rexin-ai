import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { emailOTP } from "better-auth/plugins"
import { resend } from './resend';
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema"

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg",
        schema,
    }),
    emailAndPassword: { 
        enabled: true, 
    }, 
    socialProviders: {
        google: { 
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            prompt: "select_account", 
        },
    },
    plugins: [
        emailOTP({
            expiresIn: 60 * 10,
            async sendVerificationOTP({ email, otp, type }) { 
                if (type === "sign-in") { 
                    await resend.emails.send({
                        from:  process.env.EMAIL_FROM!,
                        to: email,
                        subject: "Your login code",
                        html: `
                            <div style="font-family: sans-serif">
                            <h2>Login Code</h2>
                            <p>Use the code below to sign in:</p>
                            <h1 style="letter-spacing: 4px;">${otp}</h1>
                            <p>This code expires in 10 minutes.</p>
                            </div>
                        `,
                    })
                } else if (type === "email-verification") { 
                    await resend.emails.send({
                        from:  process.env.EMAIL_FROM!,
                        to: email,
                        subject: "Verify your email address",
                        html: `
                            <div style="font-family: sans-serif">
                            <h2>Email Verification</h2>
                            <p>Thank you for signing up. Use the code below to verify your email:</p>
                            <h1 style="letter-spacing: 4px;">${otp}</h1>
                            <p>This code expires in 10 minutes.</p>
                            </div>
                        `,
                    })
                } else { 
                    await resend.emails.send({
                        from:  process.env.EMAIL_FROM!,
                        to: email,
                        subject: "Your Verification Code",
                        html: `
                            <div style="font-family: sans-serif">
                            <h2>Password Reset</h2>
                            <p>Use the code below to reset your password:</p>
                            <h1 style="letter-spacing: 4px;">${otp}</h1>
                            <p>This code expires in 10 minutes.</p>
                            <p>If you didn’t request this, you can safely ignore this email.</p>
                            </div>
                        `,
                    })
                } 
            }, 
        }) 
    ]

});