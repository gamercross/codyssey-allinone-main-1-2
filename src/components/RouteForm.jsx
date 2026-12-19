import { useRef, useState } from 'react';
import { toAppError } from '../lib/errors.js';
import { LIMITS, validateRoute } from '../lib/routeForm.js';
import Button from './Button.jsx';
import Field from './Field.jsx';
import RouteCard from './RouteCard.jsx';
import StatusMessage from './StatusMessage.jsx';

// 새로 쓰기와 고치기가 같이 쓴다. 다른 것은 처음 값과, 냈을 때 할 일(onSubmit)뿐이다.
export default function RouteForm({ initialValues, submitLabel, onSubmit }) {
  const formRef = useRef(null);
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState(null);

  // 오류는 상태로 두지 않고 값에서 그때그때 셈한다. 둘이 어긋날 일이 없다.
  const errors = validateRoute(values);

  const handleChange = ({ target }) => setValues({ ...values, [target.name]: target.value });
  const handleBlur = ({ target }) => setTouched({ ...touched, [target.name]: true });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSending) return;

    const firstWrong = Object.keys(errors)[0];
    if (firstWrong) {
      setTouched({ title: true, job: true, dailyHours: true, targetLevel: true, plan: true });
      formRef.current.elements[firstWrong].focus();
      return;
    }

    setIsSending(true);
    setSendError(null);
    try {
      await onSubmit(values);
    } catch (error) {
      setSendError(toAppError(error));
      setIsSending(false);
    }
  };

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: touched[name] && errors[name],
    onChange: handleChange,
    onBlur: handleBlur,
    required: true,
  });

  return (
    <div className="form-layout">
      <form className="route-form" ref={formRef} onSubmit={handleSubmit} noValidate>
        <Field label="제목" {...fieldProps('title')} />
        <Field label="직업" {...fieldProps('job')} />
        <Field
          label="하루에 할 시간"
          hint="30분은 0.5로 적어요."
          type="number"
          inputMode="decimal"
          {...LIMITS.hours}
          {...fieldProps('dailyHours')}
        />
        <Field
          label="목표 레벨"
          type="number"
          inputMode="numeric"
          {...LIMITS.level}
          {...fieldProps('targetLevel')}
        />
        <Field label="할 일" multiline rows={8} {...fieldProps('plan')} />
        {sendError && (
          <StatusMessage tone="error" title="저장하지 못했어요" text={sendError.message} />
        )}
        <Button type="submit" busy={isSending}>
          {isSending ? '저장하는 중' : submitLabel}
        </Button>
      </form>

      <section aria-label="미리보기">
        <h2>미리보기</h2>
        <RouteCard
          title={values.title || '제목'}
          job={values.job || '직업'}
          dailyHours={values.dailyHours || '0'}
          targetLevel={values.targetLevel || '0'}
          plan={values.plan || '할 일을 적으면 여기에 보여요.'}
        />
      </section>
    </div>
  );
}
