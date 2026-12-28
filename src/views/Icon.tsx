const paths = {
  back: "M15 5l-7 7 7 7",
  close: "M6 6l12 12M18 6L6 18",
  grip: "M4 8h16M4 12h16M4 16h16",
  help: "M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M9.5 9.7a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2.9-1.2 1.7M12 16.6v.1",
  history: "M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5M12 8v4.5l3 2",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z",
  minus: "M7 12h10",
  plus: "M12 5v14M5 12h14",
  sheet: "M4 5h16v14H4zM4 10h16M4 14.5h16M12 5v14",
  trash: "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13",
  trophy: "M8 4h8v6a4 4 0 0 1-8 0zM8 6H4c0 3 1.5 5 4 5M16 6h4c0 3-1.5 5-4 5M12 14v4M8 20h8M10 18h4",
  undo: "M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3",
  warning: "M12 4l9 16H3zM12 10v4M12 17v.5",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
