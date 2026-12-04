export interface NavigationUser {
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface NavigationLink {
  label: string;
  to: string;
}

export interface NavigationNotification {
  id: string;
  title: string;
  message: string;
  createdAt?: string;
  isRead: boolean;
}

export type DriverAvailability = "available" | "offline";
