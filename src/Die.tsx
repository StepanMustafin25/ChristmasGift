const PIPS: Record<number, number[]> = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/** Поворот куба, при котором грань с этим числом смотрит на игрока. */
export const FACE_ANGLE: Record<number, [number, number]> = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] };

export function Die({ angle, rolling, delay }: { angle: [number, number, number]; rolling: boolean; delay: number }) {
  return (
    <div className={"die-box" + (rolling ? " rolling" : "")} style={{ animationDelay: `${delay}ms` }} aria-hidden>
      <div className="die-shadow" />
      <div className="die-hop" style={{ animationDelay: `${delay}ms` }}>
        <div className="die-tilt">
          <div className="die-cube" style={{ transform: `rotateX(${angle[0]}deg) rotateY(${angle[1]}deg) rotateZ(${angle[2]}deg)`, transitionDelay: `${delay}ms` }}>
            <i className="core core-x" /><i className="core core-y" /><i className="core core-z" />
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className={`face face-${n}`}>
                {Array.from({ length: 9 }, (_, i) => <span key={i} className={PIPS[n].includes(i) ? "pip" : ""} />)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
