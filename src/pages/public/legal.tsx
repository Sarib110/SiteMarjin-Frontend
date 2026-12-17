import { Link } from "react-router-dom";
import { LegalPage, type LegalSection } from "./LegalPage";
import { CONTACT_EMAIL } from "../../lib/company";

const UPDATED = "December 17, 2026";
const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
const PADDLE_MOR =
  "Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. Paddle provides all customer service inquiries and handles returns.";

const TERMS: LegalSection[] = [
  {
    heading: "Who we are",
    body: (
      <p>
        SiteMargin is a project cost control service for construction and EPC companies, provided by NSM Labs
        (&quot;we&quot;, &quot;us&quot;). These terms are an agreement between us and the organisation that creates a
        SiteMargin workspace (&quot;you&quot;). The person accepting them confirms they may bind that organisation. Contact
        us at {mail}.
      </p>
    ),
  },
  {
    heading: "Your workspace and accounts",
    body: (
      <ul>
        <li>You are responsible for the people you invite, the roles you give them and everything done in your workspace.</li>
        <li>Keep passwords confidential and tell us promptly about any unauthorised access.</li>
        <li>Information you give us about your organisation and billing must be accurate and kept up to date.</li>
      </ul>
    ),
  },
  {
    heading: "Free trial and plans",
    body: (
      <p>
        A new workspace starts with a free trial, with the limits shown in the app. To continue after the trial, choose a
        paid plan. Each plan includes the seats, open projects and SiteMargin AI messages described on the{" "}
        <Link to="/pricing">pricing page</Link>. If you exceed a limit, you can upgrade or free up capacity; we do not
        charge overages without your agreement.
      </p>
    ),
  },
  {
    heading: "Payment, renewal and cancellation",
    body: (
      <>
        <p>{PADDLE_MOR}</p>
        <ul>
          <li>Subscriptions renew automatically every month or year, as you chose, until cancelled.</li>
          <li>
            You can cancel at any time from Plan &amp; billing. Your plan stays active until the end of the period you have
            paid for and then does not renew.
          </li>
          <li>Plan changes take effect immediately and are prorated, so you are charged or credited the difference.</li>
          <li>
            If a renewal payment fails, Paddle retries it. If it still cannot be collected, the subscription ends and the
            workspace becomes read-only.
          </li>
          <li>We will give at least 30 days&apos; notice of any price change, which applies from your next renewal.</li>
          <li>Invoice billing is available by agreement. Refunds are covered by our <Link to="/refunds">Refund Policy</Link>.</li>
        </ul>
      </>
    ),
  },
  {
    heading: "Acceptable use",
    body: (
      <ul>
        <li>Use SiteMargin only for lawful business purposes and in line with these terms.</li>
        <li>Do not try to break, overload, probe or bypass the security of the service or other workspaces.</li>
        <li>Do not resell, sublicense or provide the service to third parties without our written agreement.</li>
        <li>Do not upload content you have no right to use, or that is unlawful or malicious.</li>
      </ul>
    ),
  },
  {
    heading: "Your data",
    body: (
      <p>
        You own the data you put into SiteMargin. We process it only to provide, secure and support the service, as
        described in our <Link to="/privacy">Privacy Policy</Link>. You can export your data at any time while your
        workspace exists, including when it is read-only. After a subscription ends we keep the workspace for at least 90
        days so you can come back or export it, and may delete it after that if you ask us or it stays inactive.
      </p>
    ),
  },
  {
    heading: "SiteMargin AI and figures",
    body: (
      <p>
        Forecasts, reports and SiteMargin AI answers are tools to support your decisions. They are based on the data in
        your workspace and may be incomplete or wrong. They are not financial, legal or professional advice; check
        important figures before relying on them.
      </p>
    ),
  },
  {
    heading: "Availability and changes",
    body: (
      <p>
        We work to keep SiteMargin available and secure, but do not guarantee it will be uninterrupted or error-free. We
        may improve or change features; if we remove something material you rely on, we will tell you in advance where we
        reasonably can.
      </p>
    ),
  },
  {
    heading: "Suspension and termination",
    body: (
      <p>
        You can stop using SiteMargin at any time. We may suspend or close a workspace that seriously or repeatedly breaks
        these terms, or that puts the service or other customers at risk, after notice where reasonably possible.
      </p>
    ),
  },
  {
    heading: "Liability",
    body: (
      <p>
        To the extent the law allows, SiteMargin is provided &quot;as is&quot;, and neither party is liable for indirect or
        consequential losses, lost profits or lost data. Our total liability for any claim is limited to the fees you paid
        for SiteMargin in the 12 months before the claim. Nothing in these terms limits liability that cannot be limited by
        law.
      </p>
    ),
  },
  {
    heading: "General",
    body: (
      <p>
        These terms are governed by the laws of Pakistan. We may update them; when we make material changes we will notify
        workspace administrators at least 30 days before they apply. Questions: {mail}.
      </p>
    ),
  },
];

const PRIVACY: LegalSection[] = [
  {
    heading: "Who is responsible",
    body: (
      <p>
        NSM Labs provides SiteMargin. For the project data your organisation puts into a workspace, your organisation
        decides how it is used and we process it on your behalf. For account, billing and usage data we are responsible.
        Contact: {mail}.
      </p>
    ),
  },
  {
    heading: "What we collect",
    body: (
      <ul>
        <li>Account data: name, work email, company and workspace name, roles.</li>
        <li>Workspace content: projects, budgets, costs, vendors, employees and anything else you enter or upload.</li>
        <li>Usage data: sign-ins, actions, device and browser information and logs we need to run and secure the service.</li>
        <li>
          Billing data: Paddle processes payments. We receive the plan, payment status, billing country and the card brand,
          last four digits and expiry, never the full card number.
        </li>
      </ul>
    ),
  },
  {
    heading: "How we use it",
    body: (
      <ul>
        <li>To provide the service, keep it secure and fix problems.</li>
        <li>To manage your subscription, invoices and support requests.</li>
        <li>To send service emails such as sign-up confirmation, security and billing notices.</li>
        <li>To improve SiteMargin using aggregated usage information.</li>
      </ul>
    ),
  },
  {
    heading: "SiteMargin AI",
    body: (
      <p>
        When you ask SiteMargin AI a question, the relevant workspace data is sent to the AI provider we use (Google
        Gemini or Microsoft Azure OpenAI) only to produce the answer. It is not used to train public AI models.
      </p>
    ),
  },
  {
    heading: "Who we share it with",
    body: (
      <>
        <p>We do not sell personal data. We share it only with service providers that help us run SiteMargin:</p>
        <ul>
          <li>Hosting, database and infrastructure providers.</li>
          <li>Our AI provider, for SiteMargin AI answers.</li>
          <li>Paddle.com, which processes payments, tax and invoices as our Merchant of Record.</li>
          <li>Email delivery providers, for service emails.</li>
        </ul>
        <p>We may also disclose data where the law requires it.</p>
      </>
    ),
  },
  {
    heading: "Security and retention",
    body: (
      <p>
        Data is encrypted in transit, every workspace has its own isolated database, and access is limited to what is
        needed to run the service. We keep workspace data while the workspace exists and for at least 90 days after a
        subscription ends; billing records are kept as long as tax law requires.
      </p>
    ),
  },
  {
    heading: "Your rights",
    body: (
      <p>
        Depending on where you are, you may have the right to access, correct, export or delete your personal data, or to
        object to some uses. Email {mail} and we will respond within 30 days. Workspace administrators can export workspace
        data at any time.
      </p>
    ),
  },
  {
    heading: "International transfers and children",
    body: (
      <p>
        Our providers may process data outside your country, with appropriate safeguards. SiteMargin is a business service
        and is not intended for anyone under 18.
      </p>
    ),
  },
  {
    heading: "Changes",
    body: <p>We will post any changes here and update the date above. Material changes are emailed to administrators.</p>,
  },
];

const REFUNDS: LegalSection[] = [
  {
    heading: "Who handles refunds",
    body: <p>{PADDLE_MOR}</p>,
  },
  {
    heading: "New subscriptions",
    body: (
      <p>
        If SiteMargin isn&apos;t right for you, ask for a refund within 14 days of your first payment for a subscription
        and you will get it in full.
      </p>
    ),
  },
  {
    heading: "Renewals and cancellation",
    body: (
      <p>
        Renewal payments are not refunded, but you can cancel at any time from Plan &amp; billing. Your plan stays active
        until the end of the period you have paid for and then does not renew, so you are not charged again.
      </p>
    ),
  },
  {
    heading: "Plan changes",
    body: (
      <p>
        Upgrades and downgrades are prorated automatically: you are charged only the difference, or the unused amount is
        credited to your next bills.
      </p>
    ),
  },
  {
    heading: "How to ask",
    body: (
      <p>
        Email {mail} with your workspace name, or contact Paddle using the link in your receipt email. Approved refunds go
        back to the original payment method, usually within 5 to 10 business days. This policy does not affect any rights
        you have under the law where you live.
      </p>
    ),
  },
];

export function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated={UPDATED}
      intro={<p>These terms apply to your use of SiteMargin. Please read them carefully.</p>}
      sections={TERMS}
    />
  );
}

export function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated={UPDATED}
      intro={<p>This policy explains what personal data SiteMargin collects, why, and the choices you have.</p>}
      sections={PRIVACY}
    />
  );
}

export function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund Policy"
      updated={UPDATED}
      intro={<p>We want you to be happy with SiteMargin. Here is how refunds work.</p>}
      sections={REFUNDS}
    />
  );
}
