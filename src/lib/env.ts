import { z } from "zod";

const phone = z.string().regex(/^\+[1-9]\d{6,14}$/, "Use E.164 format, e.g. +16175550123");

const twilioSchema = z.object({
  TWILIO_ACCOUNT_SID: z.string().startsWith("AC"),
  TWILIO_AUTH_TOKEN: z.string().min(1),
  TWILIO_PHONE_NUMBER: phone,
  // Public URL Twilio calls (tunnel in dev, Vercel in prod). Needed to check Twilio's signature.
  PUBLIC_BASE_URL: z.url(),
  // Salon owner's mobile for hand-off alerts. Optional while testing.
  OWNER_PHONE: phone.optional().or(z.literal("").transform(() => undefined)),
});

const aiSchema = z.object({
  ANTHROPIC_API_KEY: z.string().startsWith("sk-ant-"),
  CLAUDE_MODEL: z.string().min(1).default("claude-haiku-5-5"),
});

export type TwilioEnv = z.infer<typeof twilioSchema>;
export type AiEnv = z.infer<typeof aiSchema>;

const parseEnv = <T extends z.ZodType>(schema: T, label: string): z.infer<T> => {
  const result = schema.safeParse(process.env);
  if (!result.success) {
    throw new Error(`Invalid ${label} environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
};

let twilioCache: TwilioEnv | undefined;
let aiCache: AiEnv | undefined;

export const getEnv = (): TwilioEnv => (twilioCache ??= parseEnv(twilioSchema, "Twilio"));
export const getAiEnv = (): AiEnv => (aiCache ??= parseEnv(aiSchema, "AI"));
