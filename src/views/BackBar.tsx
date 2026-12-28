import { Icon } from "./Icon.tsx";

interface Props {
  /** The screen that the back button returns to. */
  label: string;
  title: string;
  onBack: () => void;
}

export function BackBar({ label, title, onBack }: Props) {
  return (
    <header className="bar">
      <button className="text-button" onClick={onBack}>
        <Icon name="back" /> {label}
      </button>
      <h1>{title}</h1>
    </header>
  );
}
