import { Link } from "react-router-dom";
import { LegalPage, type LegalSection } from "./LegalPage";
import { CONTACT_EMAIL } from "../../lib/company";

const UPDATED = "December 23, 2026";
const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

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
        <li>Information you give us about your organisation must be accurate and kept up to date.</li>
      </ul>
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
        workspace exists. After a workspace is closed we keep it for at least 90 days so you can come back or export it,
        and may delete it after that.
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
        decides how it is used and we process it on your behalf. For account and usage data we are responsible.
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
      </ul>
    ),
  },
  {
    heading: "How we use it",
    body: (
      <ul>
        <li>To provide the service, keep it secure and fix problems.</li>
        <li>To answer support requests.</li>
        <li>To send service emails such as sign-up confirmation and security notices.</li>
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
        needed to run the service. We keep workspace data while the workspace exists and for at least 90 days after
        it is closed.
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
