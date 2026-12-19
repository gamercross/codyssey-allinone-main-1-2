// 고른 값은 부모가 가진다. 이 부품은 보여 주고, 바뀌면 알리기만 한다.
export default function RouteFilter({ filter, jobs, onChange }) {
  return (
    <div className="filters" role="search" aria-label="루트 거르기">
      <label>
        찾을 말
        <input
          type="search"
          value={filter.text}
          onChange={(event) => onChange({ ...filter, text: event.target.value })}
        />
      </label>
      <label>
        직업
        <select
          value={filter.job}
          onChange={(event) => onChange({ ...filter, job: event.target.value })}
        >
          <option value="">모든 직업</option>
          {jobs.map((job) => (
            <option key={job} value={job}>
              {job}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
