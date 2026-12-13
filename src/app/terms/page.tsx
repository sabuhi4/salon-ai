import type { Metadata } from "next";
import { LEGAL } from "@/lib/legal";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = { title: `Terms of Service · ${LEGAL.operator}` };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        These terms apply to the missed-call text service of {LEGAL.operator} ({LEGAL.location}). By using the
        service or texting a salon&apos;s {LEGAL.operator} number, you agree to them.
      </p>

      <h2>The text message program</h2>
      <ul>
        <li>
          When you call a participating salon and nobody answers, you may get one text from that salon. You can
          reply with questions about prices, hours, and booking.
        </li>
        <li>Replies may be written by AI using the salon&apos;s own information, and may sometimes be wrong. The
          salon&apos;s prices and booking system are the final source.</li>
        <li>Message frequency varies. Message and data rates may apply.</li>
        <li>Reply <strong>STOP</strong> at any time to stop messages. Reply <strong>HELP</strong> for help, or
          email {LEGAL.contactEmail}.</li>
        <li>Carriers are not liable for delayed or undelivered messages.</li>
      </ul>

      <h2>For salon owners</h2>
      <ul>
        <li>You are responsible for keeping your prices, hours, and booking link up to date in the dashboard.</li>
        <li>You must keep your login private.</li>
        <li>You can stop the service at any time; there is no long-term contract.</li>
      </ul>

      <h2>Limits</h2>
      <p>
        The service is provided &quot;as is&quot;. We are not responsible for lost bookings or for actions taken
        based on an AI reply.
      </p>

      <h2>Privacy</h2>
      <p>
        See our <a href="/privacy" className="underline">Privacy Policy</a>.
      </p>

      <h2>Contact</h2>
      <p>
        {LEGAL.contactEmail} or the <a href="/support" className="underline">support form</a>.
      </p>
    </LegalPage>
  );
}
