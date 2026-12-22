const controls = [
  ['WASD / arrows', 'Move'],
  ['Hold E', 'Work, fix, submit'],
  ['Q', 'Save at the desk'],
];

export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <main className="screen">
      <div className="sheet">
        <p className="stamp">Due 11:59 PM</p>
        <h1>Murphy&rsquo;s Deadline</h1>
        <p>
          Finish your assignment and submit it before midnight. Murphy is watching how you play, and
          will break things to match.
        </p>
        <dl className="rows">
          {controls.map(([key, action]) => (
            <div key={key}>
              <dt>
                <kbd>{key}</kbd>
              </dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
        <button type="button" autoFocus onClick={onStart}>
          Start the night
        </button>
      </div>
    </main>
  );
}
