import type {
  ProfileActivity,
  ProfileDetails,
  ProfilePenalty,
  ProfileReview,
  ProfileVehicle,
} from "../types/profile.types";

export const initialProfile: ProfileDetails = {
  name: "Abin Subash",
  email: "abin@example.com",
  phone: "",
  gender: "FEMALE",
  date_of_birth: "",
  location: "",
  memberSince: "",
  bio: "",
};

export const profileStats = [
  {
    label: "Average rating",
    value: "4.8 / 5",
    detail: "32 reviews",
    icon: "star",
    tone: "accent",
  },
  {
    label: "Completed trips",
    value: "48 trips",
    detail: "98% on-time",
    icon: "directions_car",
    tone: "primary",
  },
  {
    label: "Total distance",
    value: "2,450 km",
    detail: "184 kg CO₂ saved",
    icon: "route",
    tone: "primary",
  },
  {
    label: "Member since",
    value: "Nov 2026",
    detail: "Active commuter",
    icon: "calendar_month",
    tone: "primary",
  },
] as const;

export const profileReviews: ProfileReview[] = [
  {
    id: "review-marcus",
    author: "Marcus Chen",
    date: "21 Nov 2026",
    route: "Koramangala → Whitefield",
    rating: 5,
    message:
      "Very friendly and punctual. The journey was comfortable and smooth.",
  },
  {
    id: "review-elena",
    author: "Elena Rostova",
    date: "18 Nov 2026",
    route: "Indiranagar → Electronic City",
    rating: 5,
    message:
      "Always ready at the pickup point on time and communicates clearly on chat. Great co-passenger!",
  },
  {
    id: "review-aisha",
    author: "Aisha Rao",
    date: "12 Nov 2026",
    route: "Koramangala → Outer Ring Road",
    rating: 5,
    message:
      "Polite, respectful, and easy to coordinate pickup along the route.",
  },
];

export const profileVehicles: ProfileVehicle[] = [
  {
    id: "vehicle-honda-city",
    name: "Honda City",
    registration: "KA 01 AB 4821",
    status: "Verified",
  },
  {
    id: "vehicle-hyundai-i20",
    name: "Hyundai i20",
    registration: "KA 05 MN 1934",
    status: "Pending",
  },
];

export const profilePenalties: ProfilePenalty[] = [
  {
    id: "PEN-098",
    amount: 35,
    date: "2026-11-12",
    dateLabel: "12 Nov 2026",
    reason: "Late cancellation fee",
    status: "Paid",
  },
  {
    id: "PEN-104",
    amount: 50,
    date: "2026-11-24",
    dateLabel: "24 Nov 2026",
    reason: "Late booking cancellation (15%)",
    status: "Unpaid",
  },
];

export const profileActivities: ProfileActivity[] = [
  {
    id: "activity-trip",
    icon: "directions_car",
    title: "Completed trip: Koramangala → Whitefield",
    date: "Today, 9:05 AM",
    tone: "primary",
  },
  {
    id: "activity-review",
    icon: "star",
    title: "Received a 5-star review from Marcus Chen",
    date: "21 Nov 2026",
    tone: "accent",
  },
  {
    id: "activity-profile",
    icon: "edit_note",
    title: "Profile bio & commute location updated",
    date: "16 Nov 2026",
    tone: "muted",
  },
  {
    id: "activity-verification",
    icon: "verified_user",
    title: "Phone & email verification completed",
    date: "02 Nov 2026",
    tone: "success",
  },
];
