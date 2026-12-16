import { FolderKanban, MessageCircleQuestion, Receipt, Wrench, type LucideIcon } from 'lucide-react';

/** Support topics shared by the public support form and the client portal. */
export const SUPPORT_TOPICS: { label: string; icon: LucideIcon }[] = [
  { label: 'Existing project', icon: FolderKanban },
  { label: 'Technical issue', icon: Wrench },
  { label: 'Billing & invoices', icon: Receipt },
  { label: 'General question', icon: MessageCircleQuestion },
];

export const MIN_SUPPORT_MESSAGE = 20;
