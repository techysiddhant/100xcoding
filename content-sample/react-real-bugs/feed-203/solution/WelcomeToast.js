import { useEffect, useState } from "react";

export default function WelcomeToast({ user, bus }) {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    function onLogin(event) {
      setToasts((all) => [...all, `Welcome back, ${event.detail.name}!`]);
    }
    bus.addEventListener("login", onLogin);
    return () => bus.removeEventListener("login", onLogin);
  }, [bus, user.id]);

  return (
    <ul className="toasts">
      {toasts.map((text, i) => (
        <li key={i} role="status">
          {text}
        </li>
      ))}
    </ul>
  );
}
