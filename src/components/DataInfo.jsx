import { useEffect, useId, useRef, useState } from 'react';
import { formatStamp } from '../utils/dates.js';

/**
 * The small (i) next to every number that comes from a data source.
 * Shows source, update time, type and what the number is used for.
 */
export default function DataInfo({ item, label = 'this figure' }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onClick = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const live = item?.live;
  return (
    <span className="datainfo" ref={box}>
      <button type="button" className="datainfo-btn" aria-expanded={open} aria-controls={id} aria-label={`About the data behind ${label}`} onClick={() => setOpen((o) => !o)}>
        i
      </button>
      {open && (
        <span className="datainfo-pop" id={id} role="dialog" aria-label={`Data details for ${label}`}>
          {item ? (
            <>
              <span><b>Source</b>{item.source}</span>
              <span><b>Updated</b>{formatStamp(item.lastUpdated)}</span>
              <span><b>Type</b>{live ? 'Indicative market data' : 'Default assumption, not live'}</span>
              <span><b>Used for</b>Simulation only</span>
              {item.stale && <span className="warn">This data is more than a week old.</span>}
            </>
          ) : (
            <span>No data source is connected for this figure.</span>
          )}
        </span>
      )}
    </span>
  );
}
