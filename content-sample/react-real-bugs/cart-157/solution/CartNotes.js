export default function CartNotes({ items, onRemove }) {
  return (
    <ul className="cart">
      {items.map((item) => (
        <li key={item.id}>
          <span className="name">{item.name}</span>
          <input aria-label={`Note for ${item.name}`} placeholder="Add a note" defaultValue={item.note} />
          <button onClick={() => onRemove(item.id)}>Remove</button>
        </li>
      ))}
    </ul>
  );
}
