import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using FoodLoop to donate and redistribute surplus food.",
};

const UPDATED = "1 January 2025";

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-extrabold text-forest sm:text-4xl dark:text-white">Terms of Service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {UPDATED}</p>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-bold text-foreground">1. Acceptance</h2>
          <p className="mt-2">
            By creating an account or using FoodLoop, you agree to these terms. If you do not agree, do not use the
            platform.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">2. What FoodLoop does</h2>
          <p className="mt-2">
            FoodLoop is a coordination platform. It connects donors of surplus food with verified NGOs. We do not take
            possession of food, arrange transport, or guarantee that any donation will be collected or consumed. The
            donor and the NGO are responsible for the actual handover.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">3. Donor responsibilities</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Only list food that is safe to eat and handled hygienically.</li>
            <li>Provide accurate quantity, expiry and pickup-window information.</li>
            <li>Keep listed food available until the pickup window ends or the listing expires.</li>
            <li>Respond to requests in good faith and honour accepted pickups.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">4. NGO responsibilities</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>NGOs must be verified by a FoodLoop admin before they can request food.</li>
            <li>Request only food your organisation can collect, store and distribute safely.</li>
            <li>Update request status honestly as the pickup progresses.</li>
            <li>Comply with all food-safety and charitable regulations that apply to you.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">5. Food safety disclaimer</h2>
          <p className="mt-2">
            FoodLoop does not inspect, test or certify food. All food is donated &quot;as is&quot;. Neither FoodLoop
            nor its operators are liable for illness, injury or loss arising from donated food. If you have doubts
            about food safety, do not consume it.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">6. Acceptable use</h2>
          <p className="mt-2">You may not:</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>List food you have reason to believe is unsafe or spoiled.</li>
            <li>Harass, impersonate or mislead other users.</li>
            <li>Scrape, overload or attempt to break the platform.</li>
            <li>Use FoodLoop for any unlawful purpose.</li>
          </ul>
          <p className="mt-2">
            We may suspend or remove accounts that violate these terms, especially NGOs that fail verification
            requirements.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">7. Impact figures</h2>
          <p className="mt-2">
            Statistics shown on the platform (meals served, CO₂ avoided, etc.) are estimates computed from listing data.
            They are provided for information only and are not audited figures.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">8. Limitation of liability</h2>
          <p className="mt-2">
            To the maximum extent permitted by law, FoodLoop is provided &quot;as is&quot; without warranties of any
            kind. We are not liable for indirect, incidental or consequential damages, or for the acts or omissions of
            donors and NGOs.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">9. Changes</h2>
          <p className="mt-2">
            We may update these terms; continued use after changes means you accept the new terms. The date above shows
            the latest revision.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">10. Contact</h2>
          <p className="mt-2">
            Questions about these terms:{" "}
            <a href="mailto:legal@foodloop.app" className="font-semibold text-primary hover:underline">
              legal@foodloop.app
            </a>
            . See also our{" "}
            <Link href="/privacy" className="font-semibold text-primary hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
