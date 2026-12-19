import { useState } from 'react';
import { toAppError } from '../lib/errors.js';
import Button from './Button.jsx';
import StatusMessage from './StatusMessage.jsx';

// 한 번 누르면 묻고, 한 번 더 눌러야 지운다.
export default function DeleteButton({ question, onDelete }) {
  const [step, setStep] = useState('idle'); // idle → asking → sending
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    setStep('sending');
    setError(null);
    try {
      await onDelete();
    } catch (reason) {
      setError(toAppError(reason));
      setStep('asking');
    }
  };

  if (step === 'idle') {
    return (
      <Button quiet onClick={() => setStep('asking')}>
        지우기
      </Button>
    );
  }
  return (
    <div className="confirm" role="group" aria-label="지우기 확인">
      <p>{question}</p>
      {error && <StatusMessage tone="error" title="지우지 못했어요" text={error.message} />}
      <div className="button-row">
        <Button quiet autoFocus disabled={step === 'sending'} onClick={() => setStep('idle')}>
          그만두기
        </Button>
        <Button busy={step === 'sending'} onClick={handleDelete}>
          {step === 'sending' ? '지우는 중' : '네, 지울게요'}
        </Button>
      </div>
    </div>
  );
}
