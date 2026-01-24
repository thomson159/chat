import { Dashboard } from '~/components/Dashboard/Dashboard';

export function meta({ }) {
  return [{ title: 'Dashboard' }, { name: 'description', content: 'Dashboard' }];
}

export default function All() {
  return <Dashboard />;
}
