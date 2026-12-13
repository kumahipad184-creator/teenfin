import React from "react";

// Original illustration: a mint glass piggy bank on a pedestal, a stack of coins,
// a bank card and a plant. Colors come from theme tokens so it works in light and dark.
const v = (name: string) => `var(--color-${name})`;

function Coin({ x, y, rx = 46, ry = 12, depth = 9 }: { x: number; y: number; rx?: number; ry?: number; depth?: number }) {
	return (
		<g>
			<path d={`M ${x - rx} ${y} v ${depth} a ${rx} ${ry} 0 0 0 ${rx * 2} 0 v ${-depth}`} fill="url(#goldEdge)" />
			<ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#goldFace)" />
			<ellipse cx={x} cy={y} rx={rx - 7} ry={ry - 2.5} fill="none" stroke={v("illus-gold-3")} strokeOpacity="0.35" strokeWidth="1.2" />
		</g>
	);
}

export function HeroArt({ className = "" }: { className?: string }) {
	return (
		<svg viewBox="0 0 640 520" className={className} role="img" aria-label="Piggy bank, coins, bank card and a plant">
			<defs>
				<linearGradient id="pigBody" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" style={{ stopColor: v("illus-mint-1") }} />
					<stop offset="0.55" style={{ stopColor: v("illus-mint-2") }} />
					<stop offset="1" style={{ stopColor: v("illus-mint-3") }} />
				</linearGradient>
				<linearGradient id="pigShade" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" style={{ stopColor: v("illus-mint-3"), stopOpacity: 0 }} />
					<stop offset="1" style={{ stopColor: v("illus-mint-4"), stopOpacity: 0.55 }} />
				</linearGradient>
				<linearGradient id="goldFace" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" style={{ stopColor: v("illus-gold-1") }} />
					<stop offset="1" style={{ stopColor: v("illus-gold-2") }} />
				</linearGradient>
				<linearGradient id="goldEdge" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" style={{ stopColor: v("illus-gold-3") }} />
					<stop offset="0.5" style={{ stopColor: v("illus-gold-2") }} />
					<stop offset="1" style={{ stopColor: v("illus-gold-3") }} />
				</linearGradient>
				<linearGradient id="silverFace" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" style={{ stopColor: v("illus-silver-1") }} />
					<stop offset="1" style={{ stopColor: v("illus-silver-2") }} />
				</linearGradient>
				<linearGradient id="cardFace" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" style={{ stopColor: v("illus-card"), stopOpacity: 0.85 }} />
					<stop offset="1" style={{ stopColor: v("illus-card") }} />
				</linearGradient>
				<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" style={{ stopColor: v("illus-mint-1") }} />
					<stop offset="1" style={{ stopColor: v("illus-mint-1"), stopOpacity: 0 }} />
				</radialGradient>
			</defs>

			<circle cx="340" cy="250" r="250" fill="url(#glow)" />

			<g>
				<path d="M520 250 C 470 170, 470 100, 520 40 C 545 110, 545 180, 520 250 Z" fill={v("illus-leaf-1")} />
				<path d="M520 250 C 560 180, 610 150, 640 150 C 620 200, 580 240, 520 250 Z" fill={v("illus-leaf-2")} />
				<path d="M515 255 C 455 210, 420 190, 380 195 C 410 240, 460 262, 515 255 Z" fill={v("illus-leaf-2")} />
				<path d="M522 240 C 560 140, 600 90, 630 70 C 625 140, 590 200, 522 240 Z" fill={v("illus-leaf-1")} />
				<path d="M520 250 L 520 60" stroke={v("illus-leaf-2")} strokeWidth="3" fill="none" />
				<rect x="478" y="240" width="88" height="70" rx="12" fill={v("illus-block")} />
				<rect x="478" y="240" width="88" height="14" rx="7" fill={v("illus-shadow")} />
			</g>

			<rect x="430" y="330" width="210" height="190" fill={v("illus-block")} />
			<rect x="430" y="330" width="210" height="8" fill={v("illus-shadow")} />

			<g transform="rotate(-24 540 300)">
				<rect x="445" y="230" width="210" height="132" rx="16" fill="url(#cardFace)" />
				<rect x="470" y="262" width="36" height="28" rx="6" fill="url(#goldFace)" />
				<path d="M470 276 h36 M488 262 v28" stroke={v("illus-gold-3")} strokeWidth="1.5" opacity="0.6" />
			</g>

			<ellipse cx="300" cy="440" rx="180" ry="20" fill={v("illus-shadow")} />

			<g>
				<rect x="190" y="370" width="44" height="64" rx="18" fill={v("illus-mint-3")} />
				<rect x="250" y="384" width="40" height="54" rx="16" fill={v("illus-mint-2")} />
				<rect x="340" y="384" width="40" height="54" rx="16" fill={v("illus-mint-2")} />
				<rect x="390" y="370" width="44" height="64" rx="18" fill={v("illus-mint-3")} />
				<path d="M438 270 c 24 -6 28 22 10 24 c -14 1 -12 -18 4 -16" fill="none" stroke={v("illus-mint-3")} strokeWidth="7" strokeLinecap="round" />
				<ellipse cx="310" cy="290" rx="135" ry="112" fill="url(#pigBody)" />
				<ellipse cx="310" cy="290" rx="135" ry="112" fill="url(#pigShade)" />
				<path d="M215 205 L 200 140 L 262 182 Z" fill={v("illus-mint-2")} />
				<path d="M222 196 L 213 158 L 250 184 Z" fill={v("illus-mint-3")} opacity="0.55" />
				<path d="M300 182 L 318 128 L 352 190 Z" fill={v("illus-mint-2")} />
				<rect x="290" y="186" width="70" height="12" rx="6" fill={v("illus-mint-4")} opacity="0.7" />
				<ellipse cx="190" cy="300" rx="44" ry="50" fill={v("illus-mint-2")} />
				<ellipse cx="190" cy="300" rx="44" ry="50" fill="url(#pigShade)" opacity="0.6" />
				<ellipse cx="176" cy="296" rx="8" ry="13" fill={v("illus-mint-4")} />
				<ellipse cx="204" cy="296" rx="8" ry="13" fill={v("illus-mint-4")} />
				<ellipse cx="232" cy="244" rx="8" ry="10" fill={v("illus-card")} />
				<ellipse cx="292" cy="236" rx="9" ry="11" fill={v("illus-card")} />
				<circle cx="235" cy="240" r="2.5" fill={v("illus-block")} />
				<circle cx="295" cy="232" r="3" fill={v("illus-block")} />
				<path d="M250 205 C 300 180, 370 185, 410 220" fill="none" stroke={v("illus-block")} strokeOpacity="0.7" strokeWidth="9" strokeLinecap="round" />
				<ellipse cx="370" cy="330" rx="40" ry="18" fill={v("illus-block")} opacity="0.18" />
			</g>

			<g>
				{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
					<Coin key={i} x={110 - (i % 2) * 3} y={460 - i * 13} />
				))}
				<ellipse cx="107" cy="369" rx="30" ry="6" fill="none" stroke={v("illus-gold-3")} strokeOpacity="0.3" />
				<text x="107" y="373" textAnchor="middle" fontSize="13" fontWeight="700" fill={v("illus-gold-3")} opacity="0.65">
					100
				</text>
			</g>

			<g>
				<ellipse cx="250" cy="478" rx="56" ry="15" fill="url(#silverFace)" />
				<ellipse cx="250" cy="478" rx="44" ry="11" fill="none" stroke={v("illus-silver-2")} strokeWidth="1.5" />
				<text x="250" y="483" textAnchor="middle" fontSize="13" fontWeight="700" fill={v("illus-silver-2")}>
					100
				</text>
				<Coin x={380} y={470} rx={40} ry={11} depth={7} />
			</g>
		</svg>
	);
}
