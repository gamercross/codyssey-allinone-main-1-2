import Button from '../components/Button.jsx';
import PageSection from '../components/PageSection.jsx';
import StatusMessage from '../components/StatusMessage.jsx';

export default function NotFoundPage() {
  return (
    <PageSection title="없는 주소">
      <StatusMessage title="이 주소에는 화면이 없어요" text="주소를 다시 보거나 첫 화면에서 찾아 주세요.">
        <Button to="/">첫 화면으로</Button>
      </StatusMessage>
    </PageSection>
  );
}
