import { createFileRoute } from '@tanstack/react-router';
import { ShieldCheck } from 'lucide-react';

import { requirePlatformAdmin } from '@/session/guards';
import { type NavItem, PanelLayout } from '@/shared/layouts/panel-layout';

const nav: NavItem[] = [{ to: '/admin', label: 'Início', icon: ShieldCheck }];

export const Route = createFileRoute('/_authenticated/admin')({
  beforeLoad: requirePlatformAdmin,
  component: () => <PanelLayout title="Administração" nav={nav} />,
});
