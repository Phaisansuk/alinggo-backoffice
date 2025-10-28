import { ShieldCheck, LayoutDashboard, Building, Users, Briefcase, MessageSquare, Settings, CreditCard, Star, Calendar, BarChart3, FileText } from 'lucide-react';

// Define the type for a navigation link
export interface NavLink {
  href: string;
  label: string;
  icon: React.ElementType;
  roles: string[]; // Which roles can see this link
}

// Define the navigation structure
export const navLinks: NavLink[] = [
  { href: '/owner', label: 'Dashboard', icon: LayoutDashboard, roles: ['OWNER_ADMIN', 'OWNER_STAFF', 'OWNER_VIEWER'] },
  { href: '/owner/properties', label: 'Properties', icon: Building, roles: ['OWNER_ADMIN', 'OWNER_STAFF'] },
  { href: '/owner/reservations', label: 'Reservations', icon: Briefcase, roles: ['OWNER_ADMIN', 'OWNER_STAFF'] },
  { href: '/owner/calendar', label: 'Calendar', icon: Calendar, roles: ['OWNER_ADMIN', 'OWNER_STAFF'] },
  { href: '/owner/finance', label: 'Finance', icon: CreditCard, roles: ['OWNER_ADMIN', 'OWNER_VIEWER'] },
  { href: '/owner/reviews', label: 'Reviews', icon: Star, roles: ['OWNER_ADMIN', 'OWNER_STAFF'] },
  { href: '/owner/verification', label: 'Verification', icon: ShieldCheck, roles: ['OWNER_ADMIN'] },
  { href: '/owner/reports/marketers', label: 'Marketer Report', icon: BarChart3, roles: ['OWNER_ADMIN', 'OWNER_VIEWER'] },
  { href: '/owner/legal-registration', label: 'Legal Registration', icon: FileText, roles: ['OWNER_ADMIN'] },
  // ... Add other owner links

  { href: '/marketer', label: 'Dashboard', icon: LayoutDashboard, roles: ['USER'] },
  { href: '/marketer/marketplace', label: 'Marketplace', icon: Building, roles: ['USER'] },
  // ... Add other marketer links

  { href: '/surveyor/jobs', label: 'Work Board', icon: LayoutDashboard, roles: ['USER'] },
  { href: '/surveyor/assignments', label: 'My Assignments', icon: Briefcase, roles: ['USER'] },
  // ... Add other surveyor links

  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN'] },
  { href: '/admin/users', label: 'User Management', icon: Users, roles: ['ADMIN'] },
  { href: '/admin/disputes', label: 'Disputes', icon: ShieldCheck, roles: ['ADMIN'] },
  { href: '/admin/reviews', label: 'Reviews', icon: MessageSquare, roles: ['ADMIN'] },
  { href: '/admin/settings', label: 'Settings', icon: Settings, roles: ['ADMIN'] },
  // ... Add other admin links
];