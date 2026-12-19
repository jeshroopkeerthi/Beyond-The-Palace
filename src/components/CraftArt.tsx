import type { CraftKind } from '../types';

export function CraftArt({ kind, className = '' }: { kind: CraftKind; className?: string }) {
  return (
    <svg
      viewBox="0 0 400 220"
      className={className}
      role="img"
      aria-label={`${kind} craft illustration`}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="220" fill="var(--surface)" />
      <path
        d="M-20 188C80 138 130 220 226 164S360 114 430 148"
        fill="none"
        stroke="var(--border)"
        strokeWidth="1.5"
      />
      <circle cx="340" cy="38" r="58" fill="var(--ochre-soft)" />
      <circle cx="46" cy="190" r="72" fill="var(--rosewood-soft)" />

      {kind === 'ganjifa' && (
        <g>
          <circle cx="178" cy="107" r="73" fill="var(--primary)" />
          <circle
            cx="178"
            cy="107"
            r="62"
            fill="var(--background)"
            stroke="var(--heritage)"
            strokeWidth="3"
          />
          <circle
            cx="178"
            cy="107"
            r="45"
            fill="var(--ochre-soft)"
            stroke="var(--primary)"
            strokeWidth="1.5"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <path
              key={angle}
              d="M178 65C187 78 187 87 178 96C169 87 169 78 178 65Z"
              fill="var(--heritage)"
              transform={`rotate(${angle} 178 107)`}
            />
          ))}
          <circle cx="178" cy="107" r="16" fill="var(--primary)" />
          <path d="M168 108Q178 88 188 108Q178 126 168 108Z" fill="var(--background)" />
          <circle
            cx="267"
            cy="138"
            r="48"
            fill="var(--heritage)"
            stroke="var(--primary)"
            strokeWidth="3"
          />
          <circle cx="267" cy="138" r="34" fill="var(--background)" />
          <path d="M251 145Q267 99 283 145Q267 159 251 145Z" fill="var(--live)" />
          <path d="M283 178L329 56" stroke="var(--foreground)" strokeWidth="5" strokeLinecap="round" />
          <path d="M329 56L337 35" stroke="var(--heritage)" strokeWidth="9" strokeLinecap="round" />
        </g>
      )}

      {kind === 'inlay' && (
        <g>
          <rect x="83" y="30" width="232" height="164" rx="12" fill="var(--primary)" />
          {[52, 82, 112, 142, 172].map((y) => (
            <path
              key={y}
              d={`M95 ${y}Q190 ${y - 15} 303 ${y + 4}`}
              fill="none"
              stroke="var(--rosewood-soft)"
              strokeWidth="3"
            />
          ))}
          <path
            d="M128 137V105Q128 72 165 70H220Q249 71 251 99L257 119Q269 123 276 113L281 121Q276 146 248 141L238 128V164H222V134H167V164H150V131Z"
            fill="var(--background)"
          />
          <path d="M135 81Q117 67 111 86Q113 107 132 105" fill="var(--heritage)" />
          <path d="M218 75Q237 60 245 80L238 99" fill="var(--heritage)" />
          <circle cx="230" cy="91" r="3" fill="var(--foreground)" />
          <path d="M173 78L192 97L173 116L154 97Z" fill="var(--heritage)" />
          <path d="M173 85L184 97L173 109L162 97Z" fill="var(--primary)" />
          <path d="M104 43H293" stroke="var(--heritage)" strokeWidth="2" strokeDasharray="3 7" />
        </g>
      )}

      {kind === 'silk' && (
        <g>
          <path d="M102 24H287L316 196H73Z" fill="var(--primary)" />
          <path d="M117 24H272L283 196H105Z" fill="var(--heritage)" />
          <path d="M132 24H257L248 196H140Z" fill="var(--background)" />
          {[145, 163, 181, 199, 217, 235].map((x) => (
            <path key={x} d={`M${x} 28L${x - 7} 190`} stroke="var(--border)" strokeWidth="2" />
          ))}
          <path d="M104 55H282M97 169H291" stroke="var(--primary)" strokeWidth="12" />
          <path
            d="M105 55H281M99 169H289"
            stroke="var(--heritage)"
            strokeWidth="3"
            strokeDasharray="4 6"
          />
          <path d="M57 102H341" stroke="var(--foreground)" strokeWidth="5" strokeLinecap="round" />
          <path d="M142 89L257 102L142 115L161 102Z" fill="var(--live)" />
          <circle cx="161" cy="102" r="5" fill="var(--background)" />
        </g>
      )}

      {kind === 'tiffin' && (
        <g>
          <ellipse cx="198" cy="150" rx="126" ry="33" fill="var(--rosewood-soft)" />
          <circle
            cx="190"
            cy="111"
            r="80"
            fill="var(--background)"
            stroke="var(--border)"
            strokeWidth="3"
          />
          <path d="M126 115Q138 46 206 56Q264 63 258 121Q215 151 126 115Z" fill="var(--heritage)" />
          <path
            d="M139 108Q170 73 239 91"
            fill="none"
            stroke="var(--background)"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="116" cy="142" r="28" fill="var(--primary)" />
          <circle cx="116" cy="142" r="19" fill="var(--live)" />
          <circle cx="274" cy="144" r="27" fill="var(--primary)" />
          <circle cx="274" cy="144" r="18" fill="var(--background)" />
          <path
            d="M295 50Q304 34 296 22M313 55Q324 36 315 20"
            fill="none"
            stroke="var(--muted-foreground)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M284 64H331L325 101Q309 113 291 101Z" fill="var(--primary)" />
          <path
            d="M331 72Q352 74 341 91Q335 98 326 94"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="6"
          />
        </g>
      )}

      {kind === 'lacquer' && (
        <g>
          <path d="M119 160H302" stroke="var(--primary)" strokeWidth="8" strokeLinecap="round" />
          <path
            d="M146 160V179M271 160V179"
            stroke="var(--primary)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M135 118Q143 81 187 82L216 53L244 59L253 91L280 105L268 127H231L217 145H160Z"
            fill="var(--heritage)"
            stroke="var(--primary)"
            strokeWidth="3"
          />
          <path d="M216 54L208 35L225 45L238 32L241 58" fill="var(--live)" />
          <path
            d="M154 98Q192 115 233 91M148 113Q192 133 244 107"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="7"
          />
          <circle cx="232" cy="72" r="4" fill="var(--foreground)" />
          <circle cx="174" cy="151" r="22" fill="var(--primary)" />
          <circle cx="174" cy="151" r="10" fill="var(--background)" />
          <circle cx="245" cy="151" r="22" fill="var(--primary)" />
          <circle cx="245" cy="151" r="10" fill="var(--background)" />
          <path d="M92 58V139" stroke="var(--foreground)" strokeWidth="5" />
          {[70, 88, 106, 124].map((y, idx) => (
            <rect
              key={y}
              x="73"
              y={y}
              width="38"
              height="12"
              rx="6"
              fill={idx % 2 ? 'var(--heritage)' : 'var(--live)'}
            />
          ))}
        </g>
      )}

      {kind === 'stepwell' && (
        <g>
          <path
            d="M55 188H345M78 166H322M101 144H299M124 122H276M147 100H253"
            stroke="var(--primary)"
            strokeWidth="9"
          />
          <path d="M55 188L147 100M345 188L253 100" stroke="var(--primary)" strokeWidth="4" />
          <path
            d="M99 102V47H301V102"
            fill="var(--ochre-soft)"
            stroke="var(--primary)"
            strokeWidth="3"
          />
          {[126, 200, 274].map((x) => (
            <path
              key={x}
              d={`M${x - 25} 101V73Q${x - 25} 45 ${x} 45Q${x + 25} 45 ${x + 25} 73V101`}
              fill="var(--primary)"
            />
          ))}
          <path
            d="M151 101V77Q151 59 126 59Q101 59 101 77V101M249 101V77Q249 59 274 59Q299 59 299 77V101"
            fill="var(--background)"
          />
          <path d="M176 101V74Q176 51 200 51Q224 51 224 74V101" fill="var(--background)" />
          <path d="M166 188H234L218 143H182Z" fill="var(--live)" opacity="0.75" />
          <circle cx="319" cy="38" r="17" fill="var(--heritage)" />
        </g>
      )}

      <path d="M22 25H65M22 32H48" stroke="var(--heritage)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
