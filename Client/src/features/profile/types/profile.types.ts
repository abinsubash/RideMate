export type ProfilePreviewState =
  | "default"
  | "pending-driver"
  | "driver-approved"
  | "no-photo"
  | "empty-bio"
  | "loading"
  | "error";
export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface ProfileReview {
  id: string;
  author: string;
  date: string;
  route: string;
  rating: number;
  message: string;
}

export interface ProfileVehicle {
  id: string;
  name: string;
  registration: string;
  status: "Verified" | "Pending";
}

export interface ProfilePenalty {
  id: string;
  amount: number;
  date: string;
  dateLabel: string;
  reason: string;
  status: "Paid" | "Unpaid";
}

export interface ProfileActivity {
  id: string;
  icon: string;
  title: string;
  date: string;
  tone: "primary" | "accent" | "success" | "muted";
}
export interface ProfileDetails {
  name: string;
  email: string;
  phone: string;
  gender: Gender | "";
  date_of_birth: string;
  location: string;
  memberSince: string;
  bio: string;
  avatarUrl?: string;
}
