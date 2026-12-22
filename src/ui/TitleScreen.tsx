const controls = [
  ['WASD', 'Move'],
  ['E', 'Work, fix, submit'],
  ['Q', 'Save'],
  ['M', 'Mute'],
  ['Shift', 'Sprint'],
  ['Scroll', 'Zoom'],
];

export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <main className="title">
      <div className="title-copy">
        <p className="title-stamp">Due 11:59 PM</p>
        <h1>
          <span>Murphy&rsquo;s</span> <span>Deadline</span>
        </h1>
        <p className="title-pitch">
          One assignment. One night. Write it, submit it, and file a hard copy. Murphy is watching, and will
          break things to match.
        </p>
        <button type="button" autoFocus onClick={onStart}>
          Start the night <kbd>Enter</kbd>
        </button>
      </div>
      <ul className="title-controls" aria-label="Controls">
        {controls.map(([key, action]) => (
          <li key={key}>
            <kbd>{key}</kbd> {action}
          </li>
        ))}
      </ul>
    </main>
  );
}
