import ChatContactsView from '~/components/Chat/ChatContactsView';

export function meta({}) {
  return [{ title: 'Dashboard' }, { name: 'description', content: 'Dashboard' }];
}

export default function Chat() {
  return (
    <>
      <ChatContactsView />
    </>
  );
}
