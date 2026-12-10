import { useState } from "react";
import WelcomeToast from "./WelcomeToast";
import "./styles.css";

const bus = new EventTarget();
const people = [
  { id: "asha", name: "Asha" },
  { id: "ravi", name: "Ravi" },
];

export default function App() {
  const [index, setIndex] = useState(0);
  const user = people[index];
  return (
    <main>
      <h1>Kirana Cart</h1>
      <p>Signed in as {user.name}</p>
      <div className="actions">
        <button onClick={() => bus.dispatchEvent(new CustomEvent("login", { detail: { name: user.name } }))}>Sign in</button>
        <button className="secondary" onClick={() => setIndex((i) => (i + 1) % people.length)}>
          Switch account
        </button>
      </div>
      <WelcomeToast key="toast" user={user} bus={bus} />
    </main>
  );
}
