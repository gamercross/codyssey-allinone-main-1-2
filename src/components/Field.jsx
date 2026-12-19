// 이름표 + 칸 + 오류 글 한 벌. multiline이면 여러 줄 칸이 된다.
export default function Field({ label, name, error, hint, multiline = false, ...rest }) {
  const Tag = multiline ? 'textarea' : 'input';
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {hint && (
        <p className="field-hint" id={hintId}>
          {hint}
        </p>
      )}
      <Tag
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={hint ? `${hintId} ${errorId}` : errorId}
        {...rest}
      />
      <p className="field-error" id={errorId}>
        {error}
      </p>
    </div>
  );
}
