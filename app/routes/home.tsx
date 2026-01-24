import { DashboardHome } from '~/components/Dashboard/DashboardHome';

export function meta({ }) {
  return [{ title: 'Dashboard' }, { name: 'description', content: 'Dashboard' }];
}

export default function Home() {
  return <DashboardHome />;
}
