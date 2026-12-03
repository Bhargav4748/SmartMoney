export const PRESET_AVATARS = [
  { id: 'ring', label: 'Ring', path: 'M12 5a7 7 0 100 14 7 7 0 000-14zm0 4a3 3 0 110 6 3 3 0 010-6z' },
  { id: 'bars', label: 'Bars', path: 'M6 18V11m6 7V6m6 12v-5' },
  { id: 'leaf', label: 'Leaf', path: 'M6 18c0-7 4-11 12-12 0 8-4 12-12 12zm0 0l6-6' },
  { id: 'spark', label: 'Spark', path: 'M12 4v5m0 6v5M4 12h5m6 0h5M7 7l3 3m4 4l3 3m0-10l-3 3m-4 4l-3 3' },
  { id: 'coin', label: 'Coin', path: 'M12 4a8 8 0 100 16 8 8 0 000-16zm-2 5h4m-4 3h4m-3 0c2 0 3 1 3 2.5S13 17 11 17l3 0' },
];

export default function Avatar({ user, size = 40 }) {
  const avatar = user?.avatar;
  if (avatar?.type === 'image' && avatar.data) {
    return <img className="avatar" src={avatar.data} alt="" width={size} height={size} style={{ width: size, height: size }} />;
  }
  const preset = PRESET_AVATARS.find((p) => p.id === avatar?.id) || PRESET_AVATARS[0];
  return (
    <span className="avatar" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={preset.path} />
      </svg>
    </span>
  );
}
