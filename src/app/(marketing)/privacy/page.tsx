import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How FoodLoop collects, uses and protects your data.",
};

const UPDATED = "1 January 2025";

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-extrabold text-forest sm:text-4xl dark:text-white">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {UPDATED}</p>

      <div className="prose-legal mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-bold text-foreground">1. What FoodLoop is</h2>
          <p className="mt-2">
            FoodLoop connects people and organisations with surplus food to verified NGOs that redistribute it to
            communities. This policy explains what information we collect, why, and the choices you have.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">2. Information we collect</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li><strong className="text-foreground">Account details:</strong> name, email, password (stored only as a bcrypt hash), role, and optional organisation, phone and address.</li>
            <li><strong className="text-foreground">Donation listings:</strong> food description, quantity, photos, pickup address, location and timing you provide.</li>
            <li><strong className="text-foreground">Request activity:</strong> requests you make or receive, status changes, notes and timestamps.</li>
            <li><strong className="text-foreground">Location:</strong> approximate coordinates you set on your profile or choose to share via your device, used for nearby matching and maps.</li>
            <li><strong className="text-foreground">Technical data:</strong> standard server logs (IP address, browser type) used for rate limiting and security.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">3. How we use your information</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>To operate accounts, listings, requests and notifications.</li>
            <li>To match donations with nearby verified NGOs.</li>
            <li>To let the two parties of an accepted request see each other&apos;s contact details so they can coordinate pickup.</li>
            <li>To compute aggregate impact statistics shown publicly.</li>
            <li>To prevent abuse through rate limiting and admin review of NGO registrations.</li>
          </ul>
          <p className="mt-2">We do not sell your personal data, and we do not use it for advertising.</p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">4. Contact details sharing</h2>
          <p className="mt-2">
            Phone numbers, email addresses and addresses are private by default. They are revealed to the other party
            only after a donor accepts an NGO&apos;s request, and remain visible for the life of that request. Declined
            requests never share contact details. Platform admins can see contact details for moderation purposes.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">5. Photos and uploads</h2>
          <p className="mt-2">
            Images you upload (donation photos, avatars) are stored on our servers and shown to other users as part of
            the relevant listing or profile. Do not upload images containing people&apos;s faces or other sensitive
            content without consent.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">6. Data retention and deletion</h2>
          <p className="mt-2">
            We keep your data while your account is active. You can update your details at any time on your profile
            page. To delete your account and associated data, contact us and we will remove it, except where we must
            retain records for legal or safety reasons.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">7. Security</h2>
          <p className="mt-2">
            Passwords are hashed with bcrypt, sessions use signed tokens, and API endpoints enforce role-based access
            control. No system is perfectly secure, so please use a strong, unique password and keep your login
            credentials private.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">8. Third parties</h2>
          <p className="mt-2">
            FoodLoop uses MongoDB Atlas for database hosting and, if you sign in with them, Google or GitHub for
            authentication. Map views use OpenStreetMap tiles. Each provider processes data under its own privacy
            policy.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">9. Children</h2>
          <p className="mt-2">
            FoodLoop is not directed at children under 13, and we do not knowingly collect their data.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">10. Changes and contact</h2>
          <p className="mt-2">
            We may update this policy; the date above shows the latest revision. Questions or deletion requests:{" "}
            <a href="mailto:privacy@foodloop.app" className="font-semibold text-primary hover:underline">
              privacy@foodloop.app
            </a>
            . See also our{" "}
            <Link href="/terms" className="font-semibold text-primary hover:underline">
              Terms of Service
            </Link>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
