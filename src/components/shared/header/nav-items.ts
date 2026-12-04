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
    label: "Explore Events",
    href: "/notes",
  },
  {
    label: "How It Works",
    href: "/how-it-works",
  },
  {
    label: "About Us",
    href: "/about",
  },
];

export const userMenuItems = [
  {
    label: "Manage Events",
    href: "/dashboard/manage-events",
  },
  {
    label: "Create Event",
    href: "/dashboard/create-event",
  },
  {
    label: "Joined Events",
    href: "/dashboard/joined-events",
  },
] as const;