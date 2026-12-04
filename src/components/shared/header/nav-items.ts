export interface NavItem {
  label: string;
  href: string;
  requiresAuth?: boolean;
}

export const navItems: NavItem[] = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Upcoming Events",
    href: "/upcoming-events",
  },
];

export const userMenuItems = [
  {
    label: "Manage Events",
    href: "/manage-events",
  },
  {
    label: "Create Event",
    href: "/create-event",
  },
  {
    label: "Joined Events",
    href: "/joined-events",
  },
] as const;