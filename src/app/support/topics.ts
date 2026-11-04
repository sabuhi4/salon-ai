// Shared by the form (client) and the action (server); "use server" files may only export functions.
export const TOPICS = {
  help: "I need help with a salon text",
  stop: "Stop texts to my number",
  data: "See or delete my data",
  owner: "I am a salon owner",
  other: "Something else",
} as const;

export type Topic = keyof typeof TOPICS;
