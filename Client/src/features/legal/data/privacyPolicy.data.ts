import type { LegalBlock, LegalDocument } from "../types/legal.types";

// Draft content: obtain legal review before publishing this policy in production.
interface PrivacyBulletList {
  introduction?: string;
  items: readonly string[];
}

interface PrivacyPolicySection {
  id: string;
  title: string;
  paragraphs: readonly string[];
  bulletLists?: readonly PrivacyBulletList[];
  subsections?: readonly {
    title: string;
    paragraphs: readonly string[];
    bulletLists?: readonly PrivacyBulletList[];
  }[];
}

const privacyPolicySections: readonly PrivacyPolicySection[] = [
  {
    id: "introduction",
    title: "Introduction",
    paragraphs: [
      'This Privacy Policy explains how RideMate collects, uses, stores and shares personal information when you use the RideMate website, applications and related services (the "Platform"). It applies to passengers, drivers and other people who interact with the Platform.',
      "RideMate is intended to help people coordinate shared commutes. We use information to provide accounts, match ride requests, support bookings and active rides, keep the Platform safe, and administer related service charges. This policy is a draft and is not a legal opinion or a statement that RideMate complies with every legal requirement.",
      "Where applicable, personal data will be handled in accordance with Indian law, including the Digital Personal Data Protection Act, 2023 and rules or provisions to the extent they have come into force, as well as other applicable laws. The legal position and commencement of provisions may change; this policy should be reviewed and updated accordingly.",
    ],
  },
  {
    id: "information-we-collect",
    title: "Information We Collect",
    paragraphs: [
      "The information we collect depends on how you use RideMate. It may include information you provide, information generated through your use of the Platform, and information received from services you choose to use.",
    ],
    bulletLists: [
      {
        items: [
          "Account and profile information, such as your name, email address, phone number, profile details and authentication information.",
          "Driver and vehicle information, including driving licence details, verification documents, vehicle details and vehicle documents submitted for review.",
          "Ride information, such as pickup and drop locations, ride requests, bookings, ride status, pickup verification and ride history.",
          "Communications and service information, such as messages, notifications, support requests, commissions, penalties and related records.",
          "Technical information needed to operate and protect the Platform, such as device, application, log and diagnostic information, where collected.",
        ],
      },
    ],
  },
  {
    id: "account-profile-information",
    title: "Account and Profile Information",
    paragraphs: [
      "You register with an email address and may also choose Google authentication. When you use Google authentication, RideMate receives account information needed to create or sign in to your RideMate account, such as your name, email address and Google account identifier; Google handles your use of its sign-in service under its own terms and privacy practices.",
      "Your profile may include your name, phone number and other information you choose to provide, such as gender, date of birth, location or a short bio. Phone numbers are profile information and are not currently verified by RideMate. You can edit profile information through the Platform where those controls are available.",
    ],
  },
  {
    id: "identity-driver-verification",
    title: "Identity and Driver Verification",
    paragraphs: [
      "People applying to drive submit driving licence details and supporting documents so RideMate administrators can review the application. This information is used to assess driver eligibility, manage the application and help protect users. Submission does not itself mean that an application has been approved.",
      "Driving licence information and sensitive driver data are encrypted at rest using AES-256-GCM. Uploaded verification documents are kept in private storage and are not publicly accessible. Access is limited to authorised operational purposes, including verification and support, subject to the controls in place.",
    ],
  },
  {
    id: "vehicle-information",
    title: "Vehicle Information",
    paragraphs: [
      "Drivers may register vehicles they own or rent. RideMate collects vehicle details and supporting documents needed to review and manage the vehicle registration. Vehicle documents are reviewed independently from driving licence verification; registering a vehicle does not by itself mean it has been approved.",
    ],
  },
  {
    id: "location-information",
    title: "Location Information",
    paragraphs: [
      "RideMate uses pickup and drop locations that users provide to support ride matching, requests and bookings. A profile commute location, if provided, may also help describe a user's regular travel area.",
      "Live location sharing is relevant during an active ride to support coordination. RideMate does not use live location sharing for a ride before ride verification. Location information may be visible to the other ride participant when needed for the relevant ride experience.",
    ],
  },
  {
    id: "ride-requests-bookings-history",
    title: "Ride Requests, Bookings and Ride History",
    paragraphs: [
      "We process information about ride requests, offers, matches, bookings, pickup and drop details, ride status, OTP pickup verification and ride history to operate the service and resolve ride-related issues. RideMate may also use this information to send service notifications and help investigate safety, misuse or disputes.",
      "RideMate provides chat and notifications in connection with its services. Messages and notification records may be processed or retained as needed to deliver those features, provide support and protect users.",
    ],
  },
  {
    id: "payments-commissions-penalties",
    title: "Payments, Commissions and Penalties",
    paragraphs: [
      "RideMate processes information about applicable commissions, penalties, amounts due and their status to administer the service and maintain relevant account or ride records. This may include records associated with a ride, a charge or a dispute.",
      "This policy does not state that RideMate stores payment card or bank account details. If a payment method or an external payment service is introduced or used, the information handled and the relevant service provider should be described here before publication.",
    ],
  },
  {
    id: "how-we-use-information",
    title: "How We Use Your Information",
    paragraphs: [
      "RideMate uses personal information for purposes connected with providing and improving the Platform, including to:",
    ],
    bulletLists: [
      {
        items: [
          "Create and manage accounts, authenticate users and maintain profiles.",
          "Review driver and vehicle applications and administer verification.",
          "Match rides, coordinate bookings and support pickup, active rides and ride history.",
          "Provide chat, notifications, customer support and account-related communications.",
          "Record and administer commissions, penalties and related service matters.",
          "Protect the Platform and users, detect or investigate misuse, fraud, security incidents or disputes, and enforce applicable terms.",
          "Meet legal obligations and establish, exercise or defend legal claims where necessary.",
        ],
      },
    ],
  },
  {
    id: "how-we-share-information",
    title: "How We Share Your Information",
    paragraphs: [
      "RideMate does not make personal information public as a general feature of the Platform. Information is shared only as needed for the purposes described in this policy, subject to applicable law and the controls available in the service.",
    ],
    bulletLists: [
      {
        items: [
          "With the other passenger or driver in a ride, to the extent needed to coordinate a request, booking or active ride. This can include relevant profile, pickup, drop or active-ride location information.",
          "With authorised RideMate administrators and personnel who need access to handle verification, support, safety or service operations.",
          "With service providers that support functions RideMate uses, such as authentication, hosting, storage, communications or technical operations, under appropriate arrangements.",
          "When required by applicable law or a valid legal process, or when reasonably necessary to protect users, the Platform or legal rights.",
        ],
      },
    ],
  },
  {
    id: "data-security",
    title: "Data Security",
    paragraphs: [
      "RideMate uses safeguards intended to protect information against unauthorised access, alteration, disclosure or loss. Driving licence information and sensitive driver data are encrypted at rest using AES-256-GCM, and uploaded verification documents are stored privately rather than being publicly accessible.",
      "No method of storage or transmission can be guaranteed to be completely secure. RideMate cannot promise absolute security, and users should protect their account credentials and promptly report suspected unauthorised use.",
    ],
  },
  {
    id: "data-retention",
    title: "Data Retention",
    paragraphs: [
      "RideMate keeps information for as long as reasonably needed for the purposes described in this policy, including providing the service, maintaining account and ride records, handling support or disputes, protecting the Platform and meeting applicable legal requirements. Retention needs vary by information type and circumstance; RideMate does not state a fixed retention period in this draft.",
      "Some information may need to be retained after a user stops using the Platform or requests deletion for legal, security, fraud-prevention or financial purposes, or to establish, exercise or defend legal claims. When information is no longer needed, RideMate intends to delete it or otherwise handle it in accordance with applicable requirements.",
    ],
  },
  {
    id: "cookies-similar-technologies",
    title: "Cookies and Similar Technologies",
    paragraphs: [
      "The Platform may use cookies or similar technologies needed for functions such as remembering preferences or supporting the service. The Platform's cookie preference controls may provide choices for categories, but the existence of a category or preference control does not mean that analytics or marketing tracking is active. The technologies actually in use should be described and kept up to date as the Platform changes.",
    ],
  },
  {
    id: "privacy-rights",
    title: "Your Privacy Rights",
    paragraphs: [
      "Depending on applicable law and the provisions in force, you may have rights relating to your personal data, which can include requesting access to information about its processing, correction or updating of inaccurate information, erasure where applicable, withdrawal of consent where processing relies on consent, and grievance redressal. The availability and scope of rights depend on the law and the circumstances.",
      "You can edit profile information through the Platform where those controls are available. For other privacy requests or concerns, use the contact details that RideMate must supply in the Contact and Privacy Requests section. RideMate may need to verify a request and may retain or decline to erase information where permitted or required by law.",
    ],
  },
  {
    id: "account-deletion-anonymisation",
    title: "Account Deletion and Anonymisation",
    paragraphs: [
      "You may request deletion of your RideMate account. A deletion request is subject to legitimate outstanding obligations and applicable retention requirements. Information that does not need to be retained will be deleted or, where appropriate, anonymised; some records may remain where needed for legal, security, fraud-prevention or financial purposes.",
      "Deleting an account may prevent you from using RideMate services associated with that account. RideMate may contact you to clarify or verify a deletion request and to explain any information that must be retained.",
    ],
  },
  {
    id: "childrens-privacy",
    title: "Children's Privacy",
    paragraphs: [
      "RideMate is not intended for children who are not legally permitted to use the service. We do not knowingly seek to collect personal information from children for an unauthorised use. If you believe a child has provided information to RideMate inappropriately, contact RideMate using the privacy contact details to be supplied in this policy.",
    ],
  },
  {
    id: "third-party-services",
    title: "Third-Party Services",
    paragraphs: [
      "RideMate may rely on third-party services for functions such as Google authentication, hosting, private document storage, communications or other operational services. The information those providers process depends on which feature is used and the provider's role. Their own privacy terms may also apply to your interaction with them.",
      "RideMate should identify the relevant providers and link to their privacy information where required before production publication. This policy does not claim that analytics, advertising or marketing tracking services are active.",
    ],
  },
  {
    id: "policy-changes",
    title: "Changes to This Privacy Policy",
    paragraphs: [
      "RideMate may update this Privacy Policy when the Platform, its data practices or applicable requirements change. The updated policy will be published on the Platform with a revised last-updated date. Where required, RideMate will provide notice or seek consent in the manner required by applicable law.",
    ],
  },
  {
    id: "contact-privacy-requests",
    title: "Contact and Privacy Requests",
    paragraphs: [
      "For privacy questions, requests or grievances, contact RideMate using the details below. These are publication placeholders and must be replaced with accurate, monitored contact information and the applicable operator details before this policy is published.",
    ],
    bulletLists: [
      {
        items: [
          "RideMate legal entity or operator: [Insert the applicable legal entity or operator name].",
          "Privacy contact email: [Insert a monitored privacy contact email address].",
          "Postal address, if required: [Insert the applicable business or correspondence address].",
        ],
      },
      {
        introduction:
          "When making a request, include enough information for RideMate to understand and verify it, but do not send passwords or unnecessary sensitive documents.",
        items: [
          "Describe the information or account concerned and the action you are requesting.",
          "RideMate may ask for proportionate information to verify your identity or authority to make the request.",
          "RideMate will respond in accordance with applicable law and may explain any limits on the request.",
        ],
      },
    ],
  },
];

function toBlocks(section: PrivacyPolicySection): LegalBlock[] {
  const blocks: LegalBlock[] = section.paragraphs.map((text) => ({
    type: "paragraph",
    text,
  }));

  const appendLists = (lists: readonly PrivacyBulletList[] = []) => {
    for (const list of lists) {
      if (list.introduction) {
        blocks.push({ type: "paragraph", text: list.introduction });
      }
      blocks.push({ type: "list", items: list.items });
    }
  };

  appendLists(section.bulletLists);
  section.subsections?.forEach((subsection) => {
    blocks.push({ type: "heading", text: subsection.title });
    blocks.push(
      ...subsection.paragraphs.map((text) => ({
        type: "paragraph" as const,
        text,
      })),
    );
    appendLists(subsection.bulletLists);
  });

  return blocks;
}

export const privacyPolicyDocument: LegalDocument = {
  title: "Privacy Policy",
  effectiveDate: "[Effective date to be confirmed]",
  lastUpdated: "[Last updated date to be confirmed]",
  draftNotice:
    "This Privacy Policy is a draft and requires qualified legal review before production publication. Confirm the operator details, contact information and dates before publishing.",
  introduction:
    "This policy describes how RideMate handles information when you use our commute and ride-sharing services, including accounts, ride matching, bookings and active rides.",
  sections: privacyPolicySections.map((section, index) => ({
    id: section.id,
    number: index + 1,
    title: section.title,
    blocks: toBlocks(section),
  })),
};
