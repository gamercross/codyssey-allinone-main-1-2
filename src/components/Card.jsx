export default function Card({ as: Tag = 'article', children }) {
  return <Tag className="card">{children}</Tag>;
}
