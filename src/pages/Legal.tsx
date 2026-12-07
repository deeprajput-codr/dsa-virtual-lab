import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Logo from "../components/site/Logo";
import { SITE } from "../lib/site";

function LegalFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Logo to="/login" />
        <Link to="/login" className="text-sm font-medium text-primary hover:text-primary">Sign in</Link>
      </div>
      <h1 className="text-2xl font-semibold text-ink sm:text-3xl">{title}</h1>
      <p className="mt-1 text-sm text-muted">Last updated: {SITE.lastUpdated}</p>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink">{children}</div>
    </div>
  );
}

function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-base font-semibold text-ink">{heading}</h2>
      <div className="mt-2 space-y-2 text-muted">{children}</div>
    </section>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalFrame title="Privacy Policy">
      <Section heading="1. Who we are">
        <p>{SITE.name} is run by {SITE.owner}. You can reach us through the contact details on the Contact and Help page.</p>
      </Section>
      <Section heading="2. What we collect">
        <ul className="list-disc space-y-1 pl-5">
          <li>Account details: your name and email address. If you sign in with Google, we receive the name and email on your Google account.</li>
          <li>Learning activity: which practicals you open, simulation runs you complete, and your Java runs with the result.</li>
          <li>Code and input: the Java code you run and the input you type. Runs you save to progress keep the code.</li>
          <li>Technical data: a session record per browser tab, and basic information the server needs to keep the site working.</li>
        </ul>
      </Section>
      <Section heading="3. How we use it">
        <p>We use this information to sign you in, show your progress and history, run your Java code, keep the site secure, and improve the lessons. We do not sell your personal information.</p>
      </Section>
      <Section heading="4. Service providers">
        <p>We rely on these providers to run the site: Supabase (sign-in, database), Google (optional Google sign-in), the code runner that executes Java programs, and our hosting provider. They process data only to provide their service to us.</p>
      </Section>
      <Section heading="5. Browser storage">
        <p>We store your sign-in session, your code edits and your input answers in your browser so they are still there after a reload. You can clear them at any time from your browser settings or with the Reset buttons in the app.</p>
      </Section>
      <Section heading="6. Keeping your data safe">
        <p>Connections use HTTPS. Access to data is limited by database rules, so each student sees only their own records. Java code runs in an isolated environment with time and memory limits. No method is perfectly secure, so please use a password you do not use elsewhere.</p>
      </Section>
      <Section heading="7. Your choices">
        <p>You can ask us to show, correct or delete your personal information, or to close your account. Contact us and we will act on the request.</p>
      </Section>
      <Section heading="8. Students under 18">
        <p>If you are under 18, please use this site with a parent or guardian, who may contact us about your information.</p>
      </Section>
      <Section heading="9. Changes">
        <p>We may update this policy. The date at the top shows when it last changed. Continued use after a change means you accept the updated policy.</p>
      </Section>
    </LegalFrame>
  );
}

export function TermsOfService() {
  return (
    <LegalFrame title="Terms of Service">
      <Section heading="1. Acceptance">
        <p>By using {SITE.name} you agree to these terms. If you do not agree, please do not use the site.</p>
      </Section>
      <Section heading="2. Your account">
        <p>You are responsible for your sign-in and for activity on your account. Tell us if you think someone else has used it.</p>
      </Section>
      <Section heading="3. Acceptable use">
        <p>Do not use the site to:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>run malicious code, try to escape the code runner, or disrupt the service for others;</li>
          <li>scrape, copy or resell the lessons, simulations or content in bulk;</li>
          <li>send spam, or pretend to be someone else;</li>
          <li>break any law.</li>
        </ul>
      </Section>
      <Section heading="4. Your code and our content">
        <p>The Java code you write is yours. The simulations, lessons, layouts and text on the site belong to {SITE.owner} and may not be reused without permission.</p>
      </Section>
      <Section heading="5. Learning, not guaranteed results">
        <p>The site is for learning. We work hard to make the simulations and programs correct, but we do not guarantee that they are error-free or that they will help with any exam or job.</p>
      </Section>
      <Section heading="6. Availability">
        <p>We may change, pause or stop features at any time. The code runner depends on outside services, so it may be slow or unavailable at times.</p>
      </Section>
      <Section heading="7. Ending access">
        <p>We may suspend or close accounts that break these terms. You can stop using the site at any time.</p>
      </Section>
      <Section heading="8. Limitation of liability">
        <p>To the extent the law allows, {SITE.owner} is not liable for indirect losses arising from use of the site. The service is provided as is.</p>
      </Section>
      <Section heading="9. Governing law">
        <p>These terms are governed by the laws of India. Courts in India have jurisdiction over disputes arising from them.</p>
      </Section>
      <Section heading="10. Changes">
        <p>We may update these terms. The date at the top shows when they last changed.</p>
      </Section>
    </LegalFrame>
  );
}

export function ContactHelp() {
  return (
    <LegalFrame title="Contact and Help">
      <Section heading="Reach me on Instagram">
        <p>
          The quickest way to get in touch is Instagram:{" "}
          <a href={SITE.instagramUrl} target="_blank" rel="noreferrer" className="font-medium text-primary hover:text-primary">
            @{SITE.instagramHandle}
          </a>
        </p>
      </Section>
      {SITE.contactEmail && (
        <Section heading="Send an email">
          <p>
            Email:{" "}
            <a href={`mailto:${SITE.contactEmail}`} className="font-medium text-primary hover:text-primary">
              {SITE.contactEmail}
            </a>
          </p>
        </Section>
      )}
      <Section heading="Common questions">
        <ul className="list-disc space-y-2 pl-5">
          <li>Email code not arrived? Check spam or promotions, wait a minute, then request a new code.</li>
          <li>Google sign-in not working? Make sure pop-ups are allowed for this site, then try again.</li>
          <li>Run button disabled? Fill every box in the Input section. Errors are listed just above the button.</li>
          <li>Code gone wrong? Press Reset to original above the editor.</li>
        </ul>
      </Section>
      <Section heading="Report a problem">
        <p>Please include the page you were on, what you did, and the message you saw. A screenshot helps a lot.</p>
      </Section>
    </LegalFrame>
  );
}
