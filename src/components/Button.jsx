import { Link } from 'react-router-dom';

// to가 있으면 옮겨 가는 링크, 없으면 일을 하는 단추. 생김새는 같다.
export default function Button({ to, quiet = false, busy = false, children, ...rest }) {
  const className = quiet ? 'button button-quiet' : 'button';
  if (to) {
    return (
      <Link className={className} to={to} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <button className={busy ? `${className} spinner` : className} type="button" disabled={busy} {...rest}>
      {children}
    </button>
  );
}
