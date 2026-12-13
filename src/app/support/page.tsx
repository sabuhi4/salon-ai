import type { Metadata } from "next";
import { LEGAL } from "@/lib/legal";
import { LegalPage } from "../legal-page";
import { SupportForm } from "./support-form";

export const metadata: Metadata = { title: `Support · ${LEGAL.operator}` };

export default function SupportPage() {
  return (
    <LegalPage title="Support" showUpdated={false}>
      <p>
        Questions about a text from a salon, or want your data deleted? Send us a message below, or email{" "}
        {LEGAL.contactEmail}. To stop texts right away, reply <strong>STOP</strong> to the salon&apos;s number.
      </p>
      <SupportForm />
    </LegalPage>
  );
}
