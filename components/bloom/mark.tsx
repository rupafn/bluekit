/** A sprig with one open flower, drawn for small sizes. */
export function BloomMark() {
  return (
    <svg className="bloom-mark" viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.6 11.2C10.4 14 9.4 16.6 7.4 19" strokeWidth="1.5" /><path d="M9.5 15.8C11.2 13 14 12.6 16.6 13.8 14.8 16.4 12 17 9.5 15.8Z" fill="currentColor" stroke="none" />
      {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 -1.3C-3 -2.7 -3 -5.8 0 -6.5C3 -5.8 3 -2.7 0 -1.3Z" transform={`translate(10.8 7) rotate(${a})`} fill="currentColor" stroke="none" />)}
    </svg>
  );
}
