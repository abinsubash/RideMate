import type {
  LegalBlock,
  LegalDocument,
  LegalSectionContent,
} from "../types/legal.types";

const p = (text: string): LegalBlock => ({ type: "paragraph", text });
const ul = (...items: string[]): LegalBlock => ({ type: "list", items });

const section = (
  number: number,
  id: string,
  title: string,
  ...blocks: LegalBlock[]
): LegalSectionContent => ({ id: `section-${id}`, number, title, blocks });

const sections: readonly LegalSectionContent[] = [
  section(
    1,
    "introduction",
    "Introduction and Acceptance",
    p(
      "RideMate provides an online platform for people in India to coordinate shared commutes. Platform features may allow users to find rides, send ride requests, communicate and manage bookings. The services available may change over time.",
    ),
    p(
      "Please read these Terms and Conditions before using RideMate. Where required, RideMate will present these terms for your acceptance. If you do not agree, do not accept them or use the services covered by them. These draft terms must be reviewed before they are presented as binding terms.",
    ),
  ),
  section(
    2,
    "definitions",
    "Definitions",
    p(
      "In these Terms and Conditions, the following words have the meanings given below:",
    ),
    ul(
      '"RideMate", "we", "us" and "our" mean the operator of the RideMate platform. [COMPANY NAME – TO BE CONFIRMED]',
      '"Platform" means the RideMate website, web application and related services.',
      '"User" means any person who registers on or uses the Platform.',
      '"Passenger" means a User who searches for rides or sends Ride Requests.',
      '"Driver" means a User whose driver application has been approved by RideMate and who offers rides through the Platform.',
      '"Ride" means a journey offered by a Driver and shared with one or more Passengers through the Platform.',
      '"Booking" means a Ride Request that has been accepted and confirmed through the Platform workflow.',
      '"Ride Request" means a request made by a Passenger to join a Ride.',
      '"Administrator" means an authorised person acting on behalf of RideMate to review applications, moderate content and manage the Platform.',
    ),
  ),
  section(
    3,
    "eligibility",
    "Eligibility and Account Registration",
    p(
      "You may use RideMate only if you are legally capable of entering into a binding contract under applicable Indian law. You must provide accurate, current and complete information when you register and keep it up to date.",
    ),
    ul(
      "If you register with an email address, you must verify that email address before your account is fully usable.",
      "Google authentication may be offered as an alternative way to sign up or log in.",
      "You must keep your login credentials confidential and must not share them with others.",
      "You are responsible for all activity that takes place through your account.",
      "You must tell us promptly if you believe your account has been accessed without your permission.",
    ),
  ),
  section(
    4,
    "user-roles",
    "User Roles and Responsibilities",
    p(
      "Every User can use RideMate as a Passenger. An eligible User may also apply to become a Driver. Driver privileges are available only after RideMate approves the application.",
    ),
    p(
      "Whether you are acting as a Passenger or a Driver, you must follow these Terms and Conditions, all platform rules shown in the application, and all applicable laws.",
    ),
  ),
  section(
    5,
    "driver-registration",
    "Driver Registration and Verification",
    p(
      "To apply as a Driver, you must submit valid driving licence information and any other documents requested in the application. Administrators review driver applications.",
    ),
    ul(
      "You must not offer rides before your Driver application is approved.",
      "All information and documents you submit must be accurate, genuine and not misleading.",
      "RideMate does not promise any fixed timeline for reviewing applications.",
      "RideMate may suspend or revoke Driver approval if requirements are no longer met, if information is found to be inaccurate, or if these terms are violated.",
    ),
  ),
  section(
    6,
    "vehicle-registration",
    "Vehicle Registration and Verification",
    p(
      "Drivers may submit vehicles that they own or are legally permitted to use, including rented vehicles. You must provide accurate vehicle information and the supporting documents requested in the application.",
    ),
    ul(
      "Each vehicle is reviewed independently, and approval of one vehicle does not mean approval of another.",
      "You must not use an unapproved vehicle for rides on the Platform.",
      "You are responsible for making sure that your vehicle is legally permitted for the use you intend, roadworthy and appropriately insured under applicable law.",
      "Approval by RideMate is an internal platform review. It is not a certification, guarantee or legal confirmation of any licence, vehicle, permit or insurance.",
    ),
  ),
  section(
    7,
    "ride-requests",
    "Ride Requests and Bookings",
    p(
      "Passengers may search for available rides and submit Ride Requests through the Platform. A request does not guarantee a Booking; availability, acceptance and confirmation depend on the options and workflow shown in the Platform.",
    ),
    ul(
      "You must provide accurate pickup and drop-off information.",
      "You must not misuse the booking system, including by creating false, duplicate or abusive requests.",
    ),
  ),
  section(
    8,
    "fares-payments",
    "Ride Details, Fare and Payments",
    p(
      "Before confirming a Booking, review any fare, contribution, fee or other amount displayed for that Ride, including who is expected to pay or receive it. The calculation method, amounts and payment process must match the functionality and information shown in the Platform.",
    ),
    p(
      "RideMate may administer commissions, penalties or related records where applicable. The basis, amount, collection method and any applicable payment options must be clearly disclosed in the Platform before a User is asked to accept or pay them. No particular payment method or rate is promised by these draft terms.",
    ),
    p(
      "Do not confirm a Booking if the displayed ride or amount details are unclear. Any fare or payment terms must be reviewed by RideMate and kept consistent with the live service.",
    ),
  ),
  section(
    9,
    "cancellations",
    "Ride Cancellation and No-Shows",
    p(
      "Cancellation windows, any applicable penalties, exceptions and dispute process must be clearly shown before a User confirms a Booking. Apply only the cancellation terms presented for that Booking and permitted by applicable law.",
    ),
    p(
      "Do not repeatedly cancel Bookings, fail to appear at the agreed pickup, or otherwise misuse Ride Requests. RideMate may review reported conduct and take proportionate action under these terms, subject to applicable law.",
    ),
  ),
  section(
    10,
    "driver-responsibilities",
    "Driver Responsibilities",
    p("As a Driver, you must:"),
    ul(
      "follow all traffic laws and other applicable Indian regulations;",
      "hold a valid driving licence and keep the required vehicle documents valid;",
      "drive safely and responsibly;",
      "not discriminate against Passengers;",
      "not harass, threaten or abuse any User;",
      "not misrepresent your vehicle or the details of a Ride; and",
      "not use the Platform for any unlawful activity.",
    ),
  ),
  section(
    11,
    "passenger-responsibilities",
    "Passenger Responsibilities",
    p("As a Passenger, you must:"),
    ul(
      "provide accurate booking information;",
      "be present at the agreed pickup location;",
      "treat Drivers respectfully;",
      "follow reasonable safety instructions;",
      "not damage vehicles or engage in unlawful conduct; and",
      "not misuse the Platform or harass Drivers.",
    ),
  ),
  section(
    12,
    "otp-location",
    "Ride OTP and Live Location",
    p(
      "RideMate uses an OTP pickup verification step. Live location sharing is relevant during an active Ride and is not used for that Ride before the required verification. Users should share location only for the ride-coordination purposes presented in the Platform.",
    ),
    p(
      "Do not misuse location information made available through the Platform, including by sharing it unnecessarily or using it to follow, threaten or harass anyone.",
    ),
  ),
  section(
    13,
    "communication",
    "Communication and Notifications",
    p(
      "RideMate may provide ride-related chat, notifications and service messages to support your use of the Platform. You must not send abusive, threatening, fraudulent or unlawful messages.",
    ),
    p(
      "RideMate does not guarantee that any notification or message will be delivered at a particular time or at all.",
    ),
  ),
  section(
    14,
    "prohibited",
    "Prohibited Activities",
    p("You must not use RideMate to:"),
    ul(
      "commit fraud, impersonate another person, submit false documents or provide misleading information;",
      "harass, discriminate against, threaten or abuse any person;",
      "gain unauthorised access to the Platform or other accounts, hack, reverse engineer, or interfere with the Platform or its security;",
      "send spam, run scams, or misuse the personal information of other Users; or",
      "carry out any activity that is unlawful under applicable law.",
    ),
  ),
  section(
    15,
    "suspension",
    "Account Suspension and Termination",
    p(
      "RideMate may restrict or suspend an account where there is a reasonable safety, security, fraud-prevention or terms-enforcement concern, or where required by law. Any notice, review or appeal process will be provided where required by applicable law or RideMate policy.",
    ),
    p(
      "You may stop using the Platform and request account deletion through the available support channels. Deletion may be subject to outstanding obligations and applicable retention requirements. RideMate may retain records where necessary for legal, security, fraud-prevention or financial purposes, as described in the Privacy Policy.",
    ),
  ),
  section(
    16,
    "reviews-content",
    "Ratings, Reviews and User Content",
    p(
      "You must give honest and respectful ratings and feedback. You must not upload or share content that is illegal, abusive, misleading or that infringes anyone else's rights. RideMate may moderate or remove content where appropriate.",
    ),
  ),
  section(
    17,
    "availability",
    "Platform Availability and Changes",
    p(
      "RideMate may update, modify, suspend or discontinue features at any time. We do not guarantee that the Platform will be available without interruption or errors. Features and functionality may change over time.",
    ),
  ),
  section(
    18,
    "liability",
    "Limitation of Liability",
    p(
      "The roles and responsibilities of RideMate, Drivers and Passengers depend on how each service is operated and applicable law. This draft does not determine whether RideMate is responsible for a particular service, Ride or loss.",
    ),
    p(
      "Any exclusion or limitation of liability, including statutory exceptions and consumer rights, must be drafted and approved by qualified Indian legal counsel before these terms are used.",
    ),
    {
      type: "note",
      text: "[LEGAL REVIEW REQUIRED: Do not publish a liability limitation until qualified legal counsel has drafted and approved it for RideMate’s actual services.]",
    },
  ),
  section(
    19,
    "indemnification",
    "Indemnification",
    p(
      "Any user indemnity or allocation of liability must be reviewed and approved by qualified legal counsel before inclusion in production terms. This draft does not create an additional indemnity obligation.",
    ),
  ),
  section(20, "privacy", "Privacy and Personal Information", {
    type: "link-paragraph",
    before: "Your personal information is handled according to the RideMate ",
    linkText: "Privacy Policy",
    to: "/privacy-policy",
    after:
      ". Please read it to understand how we collect and use your information.",
  }),
  section(
    21,
    "changes",
    "Changes to These Terms",
    p(
      "RideMate may update these terms when the Platform or applicable requirements change. The updated version should show its effective date. RideMate will provide notice and obtain acceptance where required by applicable law; continued use alone will not be treated as acceptance where the law requires another process.",
    ),
  ),
  section(
    22,
    "governing-law",
    "Governing Law and Dispute Resolution",
    p(
      "These terms are intended for use in India and remain subject to applicable law. The governing-law wording, competent forum and any dispute-resolution process must be confirmed by RideMate with qualified legal counsel before publication.",
    ),
    {
      type: "note",
      text: "[PLACEHOLDER: Courts, city jurisdiction and any dispute-resolution process to be confirmed by RideMate with legal counsel.]",
    },
  ),
  section(
    23,
    "contact",
    "Contact Information",
    p(
      "For questions about these Terms and Conditions, use the verified RideMate contact details that will be published here:",
    ),
    ul(
      "RideMate legal entity or operator: [Insert the applicable legal entity or operator name].",
      "Support or legal contact email: [Insert a monitored contact email address].",
      "Postal address, if required: [Insert the applicable business or correspondence address].",
    ),
  ),
];

export const termsAndConditions: LegalDocument = {
  title: "Terms and Conditions",
  effectiveDate: "[EFFECTIVE DATE – TO BE CONFIRMED]",
  lastUpdated: "[LAST UPDATED DATE – TO BE CONFIRMED]",
  draftNotice:
    "This is a draft and requires legal review before production use. Items in square brackets are placeholders that must be replaced with confirmed business information.",
  sections,
};
