import { useRef, useState } from 'react';
import { toAppError } from '../lib/errors.js';

// 루트 폼과 로그인 폼이 같이 쓰는 일: 친 값 기억하기 · 막기 · 내는 중 · 실패.
export function useForm({ initialValues, validate, onSubmit }) {
  const formRef = useRef(null);
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState(null);

  // 오류는 상태로 두지 않고 값에서 그때그때 셈한다. 둘이 어긋날 일이 없다.
  const errors = validate(values);

  const handleChange = ({ target }) => setValues({ ...values, [target.name]: target.value });
  const handleBlur = ({ target }) => setTouched({ ...touched, [target.name]: true });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSending) return;

    const firstWrong = Object.keys(errors)[0];
    if (firstWrong) {
      setTouched(Object.fromEntries(Object.keys(values).map((name) => [name, true])));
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

  return {
    values,
    isSending,
    sendError,
    fieldProps,
    formProps: { ref: formRef, onSubmit: handleSubmit, noValidate: true },
  };
}
