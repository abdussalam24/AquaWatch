import { useState, useRef, useCallback } from 'react';
import { NALAS, STATUS_COLORS, STATUS_BG, type Nala, type NalaStatus } from '../data';

const ZONES = [
  { id: 'orangi',    name: 'Orangi',       fill: '#EFF5EC', path: 'M0,0 L200,0 L200,220 L120,280 L0,300 Z'                                        },
  { id: 'nazimabad', name: 'N. Nazimabad', fill: '#EBF2FA', path: 'M200,0 L460,0 L460,220 L200,220 Z'                                             },
  { id: 'malir',     name: 'Malir',        fill: '#FBF5EA', path: 'M460,0 L760,0 L760,240 L560,240 L460,100 Z'                                    },
  { id: 'lyari',     name: 'Lyari',        fill: '#F9ECED', path: 'M0,300 L120,280 L180,380 L110,460 L0,500 Z'                                    },
  { id: 'gulshan',   name: 'Gulshan',      fill: '#F3ECF8', path: 'M200,220 L460,220 L510,310 L440,420 L300,460 L180,380 L120,280 Z'              },
  { id: 'clifton',   name: 'Clifton',      fill: '#EBF8F6', path: 'M110,460 L180,380 L300,460 L380,490 L240,510 L110,460 Z'                       },
  { id: 'korangi',   name: 'Korangi',      fill: '#FBF5E8', path: 'M510,310 L760,240 L760,480 L600,510 L380,490 L300,460 L440,420 Z'              },
  { id: 'kemari',    name: 'Kemari',       fill: '#EAEEF5', path: 'M0,500 L110,460 L240,510 L180,520 L0,520 Z'                                    },
];

const ZONE_LABELS: Record<string, { x: number; y: number }> = {
  orangi:    { x: 88,  y: 138 },
  nazimabad: { x: 330, y: 100 },
  malir:     { x: 614, y: 105 },
  lyari:     { x: 72,  y: 390 },
  gulshan:   { x: 325, y: 345 },
  clifton:   { x: 242, y: 484 },
  korangi:   { x: 580, y: 395 },
  kemari:    { x: 112, y: 505 },
};

function LevelBarMini({ level }: { level: number }) {
  const color = level >= 75 ? '#C0392B' : level >= 50 ? '#B45309' : '#2D7A3A';
  return (
    <div style={{ width: '100%', height: 5, background: '#E2E0DA', borderRadius: 3, overflow: 'hidden', marginTop: 5 }}>
      <div style={{ width: `${Math.min(100, level)}%`, height: '100%', background: color, borderRadius: 3 }} />
    </div>
  );
}

interface PopoverData {
  nalaId: number;
  x: number;
  y: number;
}

export function MapViewScreen({ onViewNala }: { onViewNala: (id: number) => void }) {
  const [filters, setFilters] = useState<Record<NalaStatus, boolean>>({
    Normal: true, Abnormal: true, Blocked: true,
  });
  const [schematic, setSchematic] = useState(true);
  const [popover, setPopover] = useState<PopoverData | null>(null);
  const [highlightId, setHighlightId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const visibleNalas = NALAS.filter(n => filters[n.status]);

  const calcPopoverPos = useCallback((nala: Nala) => {
    if (!svgRef.current || !containerRef.current) return { x: 0, y: 0 };
    const svgRect = svgRef.current.getBoundingClientRect();
    const containerRect = containerRef.current.getBoundingClientRect();
    const scale = Math.min(svgRect.width / 760, svgRect.height / 520);
    const rendW = 760 * scale;
    const rendH = 520 * scale;
    const offsetX = (svgRect.width - rendW) / 2;
    const offsetY = (svgRect.height - rendH) / 2;
    const rx = svgRect.left - containerRect.left + offsetX + nala.mapX * scale;
    const ry = svgRect.top - containerRect.top + offsetY + nala.mapY * scale;
    const cW = containerRect.width;
    return {
      x: Math.min(rx + 14, cW - 230),
      y: Math.max(10, ry - 60),
    };
  }, []);

  const handleNodeClick = useCallback((nala: Nala, e: React.MouseEvent) => {
    e.stopPropagation();
    if (popover?.nalaId === nala.id) {
      setPopover(null);
      return;
    }
    const pos = calcPopoverPos(nala);
    setPopover({ nalaId: nala.id, ...pos });
    setHighlightId(nala.id);
  }, [popover, calcPopoverPos]);

  const handleListClick = useCallback((nala: Nala) => {
    if (popover?.nalaId === nala.id) {
      setPopover(null);
      setHighlightId(null);
      return;
    }
    const pos = calcPopoverPos(nala);
    setPopover({ nalaId: nala.id, ...pos });
    setHighlightId(nala.id);
  }, [popover, calcPopoverPos]);

  const selectedNala = popover ? NALAS.find(n => n.id === popover.nalaId) : null;

  const toggleFilter = (key: NalaStatus) => {
    setFilters(f => ({ ...f, [key]: !f[key] }));
  };

  return (
    <div style={{ height: '100vh', display: 'flex', fontFamily: "'Inter', sans-serif", overflow: 'hidden' }}>
      <style>{`
        @keyframes aqua-pulse {
          0%   { r: 10; opacity: 0.8; }
          70%  { r: 20; opacity: 0;   }
          100% { r: 20; opacity: 0;   }
        }
        .pulse-ring { animation: aqua-pulse 1.6s ease-out infinite; }
      `}</style>

      {/* Map Area */}
      <div
        ref={containerRef}
        style={{ flex: 1, position: 'relative', overflow: 'hidden', background: schematic ? '#F7F6F3' : '#2A3540' }}
        onClick={() => { setPopover(null); setHighlightId(null); }}
      >
        <svg
          ref={svgRef}
          viewBox="0 0 760 520"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          style={{ display: 'block' }}
        >
          {/* Zone polygons */}
          {ZONES.map(z => (
            <g key={z.id}>
              <path
                d={z.path}
                fill={schematic ? z.fill : 'rgba(255,255,255,0.04)'}
                stroke={schematic ? '#E2E0DA' : 'rgba(255,255,255,0.15)'}
                strokeWidth={1}
              />
              <text
                x={ZONE_LABELS[z.id].x}
                y={ZONE_LABELS[z.id].y}
                textAnchor="middle"
                fontSize={9.5}
                fill={schematic ? '#C8C5BC' : 'rgba(255,255,255,0.35)'}
                fontFamily="Inter, sans-serif"
                fontWeight={600}
                letterSpacing="0.1em"
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                {z.name.toUpperCase()}
              </text>
            </g>
          ))}

          {/* Nala nodes */}
          {visibleNalas.map(nala => {
            const color = STATUS_COLORS[nala.status];
            const isHL = highlightId === nala.id;
            return (
              <g
                key={nala.id}
                onClick={(e) => handleNodeClick(nala, e)}
                style={{ cursor: 'pointer' }}
              >
                {/* Pulsing ring for blocked */}
                {nala.status === 'Blocked' && (
                  <circle
                    className="pulse-ring"
                    cx={nala.mapX}
                    cy={nala.mapY}
                    r={10}
                    fill="none"
                    stroke="#C0392B"
                    strokeWidth={2.5}
                    opacity={0}
                  />
                )}
                {/* Highlight ring */}
                {isHL && (
                  <circle cx={nala.mapX} cy={nala.mapY} r={15} fill="none" stroke="#1B5FA8" strokeWidth={2} />
                )}
                {/* Node circle */}
                <circle cx={nala.mapX} cy={nala.mapY} r={9} fill={color} stroke="white" strokeWidth={2} />
                {/* Node ID */}
                <text
                  x={nala.mapX}
                  y={nala.mapY + 4}
                  textAnchor="middle"
                  fontSize={9}
                  fill="white"
                  fontWeight="700"
                  fontFamily="Inter, sans-serif"
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {nala.id}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Popover */}
        {popover && selectedNala && (
          <div
            style={{
              position: 'absolute',
              left: popover.x,
              top: popover.y,
              width: 215,
              background: 'white',
              borderRadius: 12,
              border: '1px solid #E2E0DA',
              boxShadow: '0 6px 20px rgba(0,0,0,0.12)',
              padding: '14px',
              zIndex: 20,
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#1A1A18', lineHeight: 1.3, flex: 1, marginRight: 8 }}>
                {selectedNala.name}
              </div>
              <span style={{
                background: STATUS_BG[selectedNala.status].bg,
                color: STATUS_BG[selectedNala.status].color,
                border: `1px solid ${STATUS_BG[selectedNala.status].border}`,
                borderRadius: 9999, padding: '1px 7px', fontSize: 10, fontWeight: 500, flexShrink: 0,
              }}>
                {selectedNala.status}
              </span>
            </div>
            <div style={{ fontSize: 12, color: '#6B6B64', marginBottom: 2 }}>
              {selectedNala.zone} · Level: <strong style={{ color: STATUS_COLORS[selectedNala.status] }}>{selectedNala.level}%</strong>
            </div>
            <LevelBarMini level={selectedNala.level} />
            <button
              onClick={() => onViewNala(selectedNala.id)}
              style={{
                marginTop: 12, width: '100%', padding: '7px 0',
                background: '#1B5FA8', color: 'white', border: 'none',
                borderRadius: 7, fontSize: 12, cursor: 'pointer',
                fontFamily: 'inherit', fontWeight: 500,
              }}
            >
              Open Detail →
            </button>
          </div>
        )}
      </div>

      {/* Left Filter Panel */}
      <div style={{
        width: 290,
        flexShrink: 0,
        background: 'white',
        borderLeft: '1px solid #E2E0DA',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{ padding: '18px 16px 12px', borderBottom: '1px solid #E2E0DA' }}>
          <div style={{ fontSize: 14, fontWeight: 500, color: '#1A1A18', marginBottom: 12 }}>Map Filters</div>

          {/* Toggles */}
          {([
            { key: 'Normal'   as NalaStatus, label: 'Show Normal'   },
            { key: 'Abnormal' as NalaStatus, label: 'Show Abnormal' },
            { key: 'Blocked'  as NalaStatus, label: 'Show Blocked'  },
          ]).map(item => (
            <div
              key={item.key}
              style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, cursor: 'pointer' }}
              onClick={() => toggleFilter(item.key)}
            >
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: STATUS_COLORS[item.key], flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 13, color: '#1A1A18' }}>{item.label}</span>
              <div style={{
                width: 32, height: 18, borderRadius: 9,
                background: filters[item.key] ? '#1B5FA8' : '#D0CEC8',
                position: 'relative', transition: 'background 0.18s', flexShrink: 0,
              }}>
                <div style={{
                  position: 'absolute', top: 2,
                  left: filters[item.key] ? 14 : 2,
                  width: 14, height: 14, borderRadius: '50%', background: 'white',
                  transition: 'left 0.18s',
                }} />
              </div>
            </div>
          ))}
        </div>

        {/* Nala list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
          {NALAS.map(nala => (
            <div
              key={nala.id}
              onClick={() => handleListClick(nala)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 16px', cursor: 'pointer',
                background: highlightId === nala.id ? '#EBF3FB' : 'transparent',
                transition: 'background 0.12s',
              }}
            >
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLORS[nala.status], flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: 12, color: '#1A1A18' }}>{nala.name}</span>
              <span style={{ fontSize: 11, color: '#9E9D96' }}>{nala.zone}</span>
            </div>
          ))}
        </div>

        {/* View toggle */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid #E2E0DA' }}>
          <div style={{ display: 'flex', background: '#F0EEE9', borderRadius: 7, padding: 2 }}>
            {[{ label: 'Schematic view', val: true }, { label: 'Satellite view', val: false }].map(opt => (
              <button
                key={String(opt.val)}
                onClick={() => setSchematic(opt.val)}
                style={{
                  flex: 1, padding: '5px 0', borderRadius: 5, border: 'none', cursor: 'pointer',
                  background: schematic === opt.val ? 'white' : 'transparent',
                  fontSize: 11, fontFamily: 'inherit',
                  color: schematic === opt.val ? '#1A1A18' : '#6B6B64',
                  fontWeight: schematic === opt.val ? 500 : 400,
                  transition: 'background 0.12s',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
