import { z } from "zod";

const phone = z.string().regex(/^\+[1-9]\d{6,14}$/, "Use E.164 format, e.g. +16175550123");

const twilioSchema = z.object({
  TWILIO_ACCOUNT_SID: z.string().startsWith("AC"),
  TWILIO_AUTH_TOKEN: z.string().min(1),
  TWILIO_PHONE_NUMBER: phone,
  // Public URL Twilio calls (tunnel in dev, Vercel in prod). Needed to check Twilio's signature.
  PUBLIC_BASE_URL: z.url(),
});

const aiSchema = z.object({
  ANTHROPIC_API_KEY: z.string().startsWith("sk-ant-"),
  CLAUDE_MODEL: z.string().min(1).default("claude-haiku-5-5"),
});

const supabaseSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  // Server only: bypasses Row Level Security. Used by Twilio webhooks.
  SUPABASE_SECRET_KEY: z.string().min(1),
});

const cronSchema = z.object({
  // Vercel Cron sends it as "Authorization: Bearer <CRON_SECRET>".
  CRON_SECRET: z.string().min(32, "CRON_SECRET must be at least 32 characters"),
});

const adminSchema = z.object({
  // Comma-separated operator emails allowed into /admin. Missing or empty means nobody.
  ADMIN_EMAILS: z
    .string()
    .default("")
    .transform((list) => list.split(",").map((email) => email.trim().toLowerCase()).filter(Boolean)),
});

export type TwilioEnv = z.infer<typeof twilioSchema>;
export type AiEnv = z.infer<typeof aiSchema>;
export type SupabaseEnv = z.infer<typeof supabaseSchema>;
export type CronEnv = z.infer<typeof cronSchema>;
export type AdminEnv = z.infer<typeof adminSchema>;

const parseEnv = <T extends z.ZodType>(schema: T, label: string): z.infer<T> => {
  const result = schema.safeParse(process.env);
  if (!result.success) {
    throw new Error(`Invalid ${label} environment variables:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
};

let twilioCache: TwilioEnv | undefined;
let aiCache: AiEnv | undefined;
let supabaseCache: SupabaseEnv | undefined;
let cronCache: CronEnv | undefined;
let adminCache: AdminEnv | undefined;

export const getEnv = (): TwilioEnv => (twilioCache ??= parseEnv(twilioSchema, "Twilio"));
export const getAiEnv = (): AiEnv => (aiCache ??= parseEnv(aiSchema, "AI"));
export const getSupabaseEnv = (): SupabaseEnv => (supabaseCache ??= parseEnv(supabaseSchema, "Supabase"));
export const getCronEnv = (): CronEnv => (cronCache ??= parseEnv(cronSchema, "Cron"));
export const getAdminEnv = (): AdminEnv => (adminCache ??= parseEnv(adminSchema, "Admin"));
