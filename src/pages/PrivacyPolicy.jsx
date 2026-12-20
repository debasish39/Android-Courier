
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  LockKeyhole,
  Smartphone,
  MapPin,
  Database,
  UserCheck,
  Trash2,
  FileText,
  Mail,
  ChevronRight,
  Shield,
  Globe,
  Clock,
  Eye,
} from "lucide-react";

const sections = [
  {
    id: "information",
    number: "01",
    title: "Information We Collect",
    icon: Database,
    content:
      "We collect information necessary to operate the OdiKart Courier application and provide delivery services.",
    bullets: [
      "Name and mobile number.",
      "Courier account and profile information.",
      "Delivery assignments and order details.",
      "Pickup and delivery addresses.",
      "Location information when permitted and required by app features.",
      "Device information, app version and diagnostic data.",
    ],
  },
  {
    id: "authentication",
    number: "02",
    title: "Phone Number & OTP Authentication",
    icon: Smartphone,
    content:
      "OdiKart Courier uses Firebase Authentication to verify courier mobile numbers using one-time passwords (OTP). Your phone number and authentication-related information may be processed by Firebase to provide secure account access.",
  },
  {
    id: "location",
    number: "03",
    title: "Location Information",
    icon: MapPin,
    content:
      "Location information may be used to support courier assignments, pickup and delivery operations, navigation, and delivery tracking. Location collection depends on the location permissions you grant and the features enabled in the application.",
    bullets: [
      "Location may be used to support delivery operations.",
      "Location permissions can be managed through your device settings.",
      "If background location is used, its purpose and collection behavior will be disclosed clearly in the app and permission prompts.",
    ],
  },
  {
    id: "usage",
    number: "04",
    title: "How We Use Your Information",
    icon: Eye,
    content: "We use collected information for the following purposes:",
    bullets: [
      "Register and authenticate courier accounts.",
      "Verify mobile numbers through OTP.",
      "Assign and manage delivery orders.",
      "Display pickup and delivery information.",
      "Manage courier earnings and delivery records, where applicable.",
      "Communicate important service updates.",
      "Improve application security and performance.",
      "Prevent fraud and unauthorized account access.",
    ],
  },
  {
    id: "firebase",
    number: "05",
    title: "Firebase & Third-Party Services",
    icon: ShieldCheck,
    content:
      "The application uses Firebase services, including Firebase Authentication, for phone number verification and account authentication. Third-party service providers may process information according to their respective privacy policies.",
    links: [
      {
        label: "Google Privacy Policy",
        url: "https://policies.google.com/privacy",
      },
      {
        label: "Firebase Privacy Information",
        url: "https://firebase.google.com/support/privacy",
      },
    ],
  },
  {
    id: "sharing",
    number: "06",
    title: "Sharing of Information",
    icon: UserCheck,
    content:
      "We do not sell your personal information. Information may be shared when necessary with authorized OdiKart administrators, delivery operations personnel, service providers supporting the application, or legal authorities when required by law.",
  },
  {
    id: "security",
    number: "07",
    title: "Data Security & Retention",
    icon: LockKeyhole,
    content:
      "We use reasonable technical and organizational measures to protect your information against unauthorized access, alteration, disclosure or destruction. We retain information only as long as necessary for service operations, legal obligations, security and dispute resolution.",
  },
  {
    id: "deletion",
    number: "08",
    title: "Account & Data Deletion",
    icon: Trash2,
    content:
      "You may request deletion of your courier account and associated personal information by contacting our support team. Some information may be retained where required for legal, financial, security or dispute-resolution purposes.",
  },
  {
    id: "children",
    number: "09",
    title: "Children's Privacy",
    icon: Shield,
    content:
      "OdiKart Courier is intended for eligible courier partners and is not designed for children. We do not knowingly collect personal information from children.",
  },
  {
    id: "updates",
    number: "10",
    title: "Changes to This Policy",
    icon: FileText,
    content:
      "We may update this Privacy Policy when our services, application features or legal requirements change. Updated versions will be published on this page with a revised effective date.",
  },
];

function Section({ section }) {
  const Icon = section.icon;

  return (
    <section
      id={section.id}
      className="scroll-mt-28 border-b border-slate-100 py-8 last:border-0"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Icon size={21} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 text-xs font-bold tracking-wider text-indigo-600">
            SECTION {section.number}
          </div>

          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            {section.title}
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-600">
            {section.content}
          </p>

          {section.bullets && (
            <ul className="mt-4 space-y-3">
              {section.bullets.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  {item}
                </li>
              ))}
            </ul>
          )}

          {section.links && (
            <div className="mt-4 flex flex-wrap gap-3">
              {section.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  {link.label}
                  <ChevronRight size={15} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function PrivacyPolicy() {
  const lastUpdated = "20 December 2026";

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-600 text-white">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />

        <nav className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
              <ShieldCheck size={25} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight">
                OdiKart
              </h1>
              <p className="text-xs text-indigo-100">
                Courier Partner
              </p>
            </div>
          </Link>

          <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white">
            Privacy Center
          </span>
        </nav>

        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 sm:pb-20">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">
            <LockKeyhole size={14} />
            YOUR PRIVACY MATTERS
          </div>

          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Privacy Policy
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-indigo-100 sm:text-base">
            Transparency matters. Learn how OdiKart Courier
            collects, uses and protects your personal information
            while you work with our delivery platform.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4 text-xs text-indigo-100">
            <span className="flex items-center gap-2">
              <Clock size={15} />
              Last updated: {lastUpdated}
            </span>

            <span className="flex items-center gap-2">
              <Globe size={15} />
              Applicable to OdiKart Courier
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Sidebar */}
          <aside className="lg:sticky lg:top-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-sm font-bold text-slate-900">
                On this page
              </h3>

              <nav className="space-y-1">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {section.number}. {section.title}
                  </a>
                ))}

                <a
                  href="#contact"
                  className="block rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                >
                  11. Contact Us
                </a>
              </nav>

              <div className="mt-6 rounded-xl bg-indigo-50 p-4">
                <ShieldCheck className="mb-2 text-indigo-600" size={22} />
                <p className="text-xs font-semibold text-indigo-900">
                  Your data, your trust.
                </p>
                <p className="mt-1 text-xs leading-5 text-indigo-700">
                  We aim to handle your information responsibly.
                </p>
              </div>
            </div>
          </aside>

          {/* Policy card */}
          <article className="min-w-0 rounded-2xl border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-9 sm:py-9">
            <div className="mb-8 rounded-xl border border-indigo-100 bg-indigo-50/70 p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-indigo-950">
                <FileText size={19} />
                Introduction
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                OdiKart ("we", "our" or "us") respects your
                privacy. This Privacy Policy explains how the
                OdiKart Courier application collects, uses,
                stores and protects your information.
              </p>
            </div>

            {sections.map((section) => (
              <Section key={section.id} section={section} />
            ))}

            {/* Contact */}
            <section id="contact" className="scroll-mt-28 pt-8">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Mail size={21} />
                </div>

                <div>
                  <span className="text-xs font-bold tracking-wider text-indigo-600">
                    SECTION 11
                  </span>

                  <h2 className="mt-1 text-xl font-bold text-slate-900">
                    Contact Us
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    For privacy questions, data-related requests
                    or account deletion, please contact the
                    OdiKart support team.
                  </p>

                  <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5">
                    <p className="font-bold text-slate-900">
                      OdiKart Support
                    </p>

                    <p className="mt-2 text-sm text-slate-600">
                      Application: OdiKart Courier
                    </p>

                    <p className="mt-2 text-sm text-slate-600">
                      Website:{" "}
                      <a
                        href="https://odikart.in"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-indigo-600 hover:underline"
                      >
                        odikart.in
                      </a>
                    </p>

                    <p className="mt-2 text-sm text-slate-600">
                      Email: YOUR_OFFICIAL_SUPPORT_EMAIL
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Footer */}
            <footer className="mt-12 border-t border-slate-100 pt-7 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <ShieldCheck size={22} />
              </div>

              <p className="text-sm font-bold text-slate-800">
                OdiKart Courier
              </p>

              <p className="mt-1 text-xs text-slate-500">
                © 2026 OdiKart. All rights reserved.
              </p>

              <p className="mt-3 text-xs text-slate-400">
                Thank you for trusting OdiKart.
              </p>
            </footer>
          </article>
        </div>
      </main>
    </div>
  );
}
