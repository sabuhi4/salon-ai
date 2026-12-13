import type { Metadata } from "next";
import { LEGAL } from "@/lib/legal";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = { title: `Privacy Policy · ${LEGAL.operator}` };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        {LEGAL.operator} ({LEGAL.location}) helps salons and other small businesses answer missed calls and
        text messages, and builds websites for them. This policy explains what we collect and how we use it.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>The phone number of people who call or text a salon that uses {LEGAL.operator}.</li>
        <li>The text of messages sent to and from the salon&apos;s {LEGAL.operator} number.</li>
        <li>For salon owners: name, email, phone number, and salon details (prices, hours, address).</li>
        <li>If you send us a form on our websites: your name, business name, email or phone, and your message.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To send a text after a missed call and to answer questions about the salon.</li>
        <li>To alert the salon owner when a person needs a human answer.</li>
        <li>To show the salon owner their message history and a daily summary.</li>
        <li>To answer you when you send us a form.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>
        We use these service providers only to run the service: Twilio (calls and text messages), Anthropic
        (AI replies), Supabase (database), Vercel and Cloudflare (hosting). We do not sell personal information.
      </p>
      <p>
        <strong>
          No mobile information will be shared with third parties or affiliates for marketing or promotional
          purposes. Text messaging originator opt-in data and consent will not be shared with any third parties.
        </strong>
      </p>

      <h2>Text messages</h2>
      <p>
        Message frequency varies. Message and data rates may apply. Reply STOP to stop messages and HELP for
        help.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep messages while the salon uses {LEGAL.operator}. When a salon stops using the service, or when
        you ask us, we delete the related data.
      </p>

      <h2>Contact</h2>
      <p>
        To see or delete your data, email {LEGAL.contactEmail} or use the{" "}
        <a href="/support" className="underline">support form</a>.
      </p>
    </LegalPage>
  );
}
