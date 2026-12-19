import React from "react";

// Original illustration: a modern green wallet with cards peeking out, a stack of coins,
// a small growth badge and leaves. Colors come from theme tokens.
const v = (name: string) => `var(--color-${name})`;

function Coin({ x, y, rx = 40, ry = 11, depth = 8 }: { x: number; y: number; rx?: number; ry?: number; depth?: number }) {
	return (
		<g>
			<path d={`M ${x - rx} ${y} v ${depth} a ${rx} ${ry} 0 0 0 ${rx * 2} 0 v ${-depth}`} fill="url(#goldEdge)" />
			<ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#goldFace)" />
			<ellipse cx={x} cy={y} rx={rx - 7} ry={ry - 2.5} fill="none" stroke={v("illus-gold-3")} strokeOpacity="0.35" strokeWidth="1.2" />
		</g>
	);
}

function Sparkle({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
	return (
		<path
			transform={`translate(${x} ${y}) scale(${s})`}
			d="M0 -12 C1.5 -3 3 -1.5 12 0 C3 1.5 1.5 3 0 12 C-1.5 3 -3 1.5 -12 0 C-3 -1.5 -1.5 -3 0 -12 Z"
			fill={color}
		/>
	);
}

function BankCard({ fill, stripe, chip = true }: { fill: string; stripe: string; chip?: boolean }) {
	return (
		<g>
			<rect width="210" height="132" rx="16" fill={fill} />
			<rect width="210" height="132" rx="16" fill="url(#cardGloss)" />
			{chip && <rect x="22" y="40" width="34" height="26" rx="6" fill={v("illus-gold-1")} stroke={v("illus-gold-2")} strokeWidth="1.5" />}
			<rect x="22" y="92" width="96" height="9" rx="4.5" fill={stripe} />
			<circle cx="170" cy="34" r="12" fill={stripe} />
			<circle cx="184" cy="34" r="12" fill={stripe} fillOpacity="0.6" />
		</g>
	);
}

export function HeroArt({ className = "" }: { className?: string }) {
	return (
		<svg viewBox="0 0 640 520" className={className} role="img" aria-label="Wallet with bank cards, coins and a growth chart">
			<defs>
				<linearGradient id="walletFront" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" style={{ stopColor: v("illus-mint-3") }} />
					<stop offset="1" style={{ stopColor: v("illus-mint-4") }} />
				</linearGradient>
				<linearGradient id="walletBack" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" style={{ stopColor: v("illus-mint-4") }} />
					<stop offset="1" style={{ stopColor: v("illus-mint-5") }} />
				</linearGradient>
				<linearGradient id="strap" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" style={{ stopColor: v("illus-mint-4") }} />
					<stop offset="1" style={{ stopColor: v("illus-mint-5") }} />
				</linearGradient>
				<linearGradient id="cardGloss" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
					<stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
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
				<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" style={{ stopColor: v("illus-mint-1") }} />
					<stop offset="1" style={{ stopColor: v("illus-mint-1"), stopOpacity: 0 }} />
				</radialGradient>
			</defs>

			{/* soft background glow */}
			<ellipse cx="330" cy="270" rx="290" ry="230" fill="url(#glow)" />

			{/* leaves behind the wallet */}
			<g>
				<path d="M470 300 C 470 210, 520 150, 590 130 C 590 220, 545 280, 470 300 Z" fill={v("illus-leaf-1")} />
				<path d="M470 300 C 520 240, 560 190, 590 130" fill="none" stroke={v("illus-leaf-2")} strokeWidth="3" strokeLinecap="round" />
				<path d="M455 305 C 420 240, 425 175, 470 120 C 500 190, 495 255, 455 305 Z" fill={v("illus-leaf-2")} />
				<path d="M455 305 C 455 240, 462 180, 470 120" fill="none" stroke={v("illus-mint-4")} strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
			</g>

			{/* shadow */}
			<ellipse cx="330" cy="452" rx="200" ry="18" fill={v("illus-shadow")} />

			{/* wallet back */}
			<rect x="160" y="196" width="320" height="236" rx="36" fill="url(#walletBack)" />

			{/* cards peeking out */}
			<g transform="translate(190 92) rotate(-9)">
				<BankCard fill={v("illus-pink-2")} stripe={v("illus-pink-3")} />
			</g>
			<g transform="translate(262 104) rotate(7)">
				<BankCard fill={v("illus-mint-1")} stripe={v("illus-mint-3")} chip={false} />
			</g>

			{/* wallet front */}
			<rect x="150" y="232" width="340" height="208" rx="36" fill="url(#walletFront)" />
			<rect x="164" y="246" width="312" height="180" rx="26" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="7 7" />
			<rect x="150" y="232" width="340" height="60" rx="30" fill="#ffffff" fillOpacity="0.08" />

			{/* strap with clasp */}
			<rect x="380" y="292" width="140" height="76" rx="38" fill="url(#strap)" />
			<rect x="390" y="302" width="120" height="56" rx="28" fill="none" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" strokeDasharray="6 6" />
			<circle cx="480" cy="330" r="17" fill="url(#goldFace)" stroke={v("illus-gold-3")} strokeOpacity="0.5" strokeWidth="2" />
			<circle cx="480" cy="330" r="7" fill={v("illus-gold-3")} fillOpacity="0.35" />

			{/* coin stack */}
			<g>
				<Coin x={96} y={430} />
				<Coin x={96} y={414} />
				<Coin x={96} y={398} />
				<Coin x={96} y={382} />
				<Coin x={100} y={366} />
				<Coin x={94} y={350} />
				<g transform="translate(118 318) rotate(-22)">
					<ellipse cx="0" cy="0" rx="26" ry="26" fill="url(#goldEdge)" />
					<ellipse cx="-3" cy="-2" rx="24" ry="24" fill="url(#goldFace)" />
					<path d="M-6 -10 h12 M-6 -3 h12 M0 -10 v22" stroke={v("illus-gold-3")} strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
				</g>
			</g>

			{/* growth badge */}
			<g transform="translate(470 54)">
				<rect width="140" height="86" rx="20" fill={v("illus-block")} />
				<rect width="140" height="86" rx="20" fill="none" stroke={v("illus-mint-2")} strokeWidth="2" />
				<rect x="18" y="52" width="14" height="18" rx="4" fill={v("illus-mint-2")} />
				<rect x="40" y="42" width="14" height="28" rx="4" fill={v("illus-mint-3")} />
				<rect x="62" y="30" width="14" height="40" rx="4" fill={v("illus-mint-4")} />
				<circle cx="108" cy="36" r="18" fill={v("illus-pink-1")} />
				<path d="M100 42 L108 32 L116 42 M108 32 V48" fill="none" stroke={v("illus-pink-3")} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
			</g>

			{/* sparkles */}
			<Sparkle x={150} y={150} s={1.1} color={v("illus-pink-2")} />
			<Sparkle x={420} y={70} s={0.7} color={v("illus-mint-3")} />
			<Sparkle x={560} y={240} s={0.8} color={v("illus-pink-2")} />
		</svg>
	);
}
