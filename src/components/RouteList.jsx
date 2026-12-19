import RouteCard from './RouteCard.jsx';

export default function RouteList({ routes }) {
  return (
    <ul className="route-list">
      {routes.map((route) => (
        <li key={route.id}>
          <RouteCard {...route} to={`/routes/${route.id}`} />
        </li>
      ))}
    </ul>
  );
}
