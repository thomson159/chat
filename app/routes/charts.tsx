import { DashboardCharts } from '~/components/Dashboard/DashboardCharts';

export function meta({ }) {
  return [{ title: 'Dashboard' }, { name: 'description', content: 'Dashboard' }];
}

export default function Charts() {
  return <DashboardCharts />;
}
