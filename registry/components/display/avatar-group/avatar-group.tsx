import "./avatar-group.css";

type Props = {
  people: { name: string; src?: string }[];
  /** How many faces to show before it says how many more. */
  max?: number;
  className?: string;
};

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  return [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => [...word][0] ?? "").join("").toUpperCase();
};

export function AvatarGroup({ people, max = 4, className = "" }: Props) {
  const more = people.length - max;
  return (
    <ul className={`bk-avatar-group ${className}`.trim()}>
      {people.slice(0, max).map((person, i) => (
        <li key={`${person.name}-${i}`} title={person.name}>{person.src ? <img src={person.src} alt={person.name} /> : <span role="img" aria-label={person.name}>{initials(person.name)}</span>}</li>
      ))}
      {more > 0 && <li><span role="img" aria-label={`${more} more`}>+{more}</span></li>}
    </ul>
  );
}
