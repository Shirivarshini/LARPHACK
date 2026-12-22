import '../styles/title-murphy.css';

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
    <>
      <div className="title-murphy" aria-hidden="true" />
      <div className="title-murphy title-murphy-arm" aria-hidden="true" />
      <main className="title">
        <div className="title-copy">
          <p className="title-stamp">Due 11:59 PM</p>
          <h1>
            <span>Murphy&rsquo;s</span> <span>Deadline</span>
          </h1>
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
    </>
  );
}
