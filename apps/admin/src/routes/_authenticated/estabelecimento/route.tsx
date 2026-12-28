import { createFileRoute } from '@tanstack/react-router';
import { Store } from 'lucide-react';

import { type NavItem, PanelLayout } from '@/shared/layouts/panel-layout';

const nav: NavItem[] = [{ to: '/estabelecimento', label: 'Início', icon: Store }];

export const Route = createFileRoute('/_authenticated/estabelecimento')({
  component: () => <PanelLayout title="Estabelecimento" nav={nav} />,
});
