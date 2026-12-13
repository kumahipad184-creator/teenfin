import React from "react";

// A small, safe markdown renderer for lesson articles: ## / ### headings, paragraphs,
// - and 1. lists, > callouts, | tables |, and **bold**. No HTML is ever injected.

function inline(text: string, keyBase: string): React.ReactNode[] {
	const parts = text.split(/(\*\*[^*]+\*\*)/g);
	return parts.map((p, i) =>
		p.startsWith("**") && p.endsWith("**") ? (
			<strong key={`${keyBase}-${i}`} className="font-semibold text-primary">
				{p.slice(2, -2)}
			</strong>
		) : (
			<React.Fragment key={`${keyBase}-${i}`}>{p}</React.Fragment>
		),
	);
}

const cells = (row: string) =>
	row
		.trim()
		.replace(/^\|/, "")
		.replace(/\|$/, "")
		.split("|")
		.map((c) => c.trim());

export function slugify(s: string) {
	return s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/(^-|-$)/g, "");
}

export function headings(md: string) {
	return md
		.split("\n")
		.filter((l) => l.startsWith("## "))
		.map((l) => ({ text: l.slice(3).trim(), id: slugify(l.slice(3)) }));
}

export function Markdown({ source }: { source: string }) {
	const lines = source.replace(/\r/g, "").split("\n");
	const out: React.ReactNode[] = [];
	let i = 0;
	let k = 0;
	while (i < lines.length) {
		const line = lines[i];
		if (!line.trim()) {
			i++;
			continue;
		}
		if (line.startsWith("## ")) {
			const text = line.slice(3).trim();
			out.push(
				<h2 key={k++} id={slugify(text)} className="mt-10 scroll-mt-24 text-xl font-semibold text-primary first:mt-0">
					{text}
				</h2>,
			);
			i++;
			continue;
		}
		if (line.startsWith("### ")) {
			out.push(
				<h3 key={k++} className="mt-6 text-lg font-semibold text-primary">
					{line.slice(4).trim()}
				</h3>,
			);
			i++;
			continue;
		}
		if (line.trim().startsWith("|")) {
			const rows: string[] = [];
			while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++]);
			const head = cells(rows[0]);
			const body = rows.slice(2).map(cells);
			out.push(
				<div key={k++} className="my-5 overflow-x-auto rounded-xl border border-border">
					<table className="w-full min-w-[480px] border-collapse text-left text-sm">
						<thead className="bg-inset">
							<tr>
								{head.map((h, j) => (
									<th key={j} className="px-3 py-2 font-semibold text-primary">
										{inline(h, `h${j}`)}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{body.map((r, ri) => (
								<tr key={ri} className="border-t border-border-weak">
									{r.map((c, ci) => (
										<td key={ci} className="px-3 py-2 align-top text-secondary tabular-nums">
											{inline(c, `c${ri}-${ci}`)}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>,
			);
			continue;
		}
		if (line.startsWith("> ")) {
			const buf: string[] = [];
			while (i < lines.length && lines[i].startsWith("> ")) buf.push(lines[i++].slice(2));
			out.push(
				<div key={k++} className="my-5 rounded-xl border-l-4 border-accent bg-accent-soft px-4 py-3 text-base leading-7 text-primary">
					{inline(buf.join(" "), `q${k}`)}
				</div>,
			);
			continue;
		}
		if (/^- /.test(line)) {
			const items: string[] = [];
			while (i < lines.length && /^- /.test(lines[i])) items.push(lines[i++].slice(2));
			out.push(
				<ul key={k++} className="my-4 space-y-2 pl-1">
					{items.map((it, j) => (
						<li key={j} className="flex gap-3 text-base leading-7 text-secondary">
							<span className="mt-[0.7rem] size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
							<span className="min-w-0">{inline(it, `li${k}-${j}`)}</span>
						</li>
					))}
				</ul>,
			);
			continue;
		}
		if (/^\d+\. /.test(line)) {
			const items: string[] = [];
			while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(lines[i++].replace(/^\d+\. /, ""));
			out.push(
				<ol key={k++} className="my-4 space-y-2">
					{items.map((it, j) => (
						<li key={j} className="flex gap-3 text-base leading-7 text-secondary">
							<span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent-ink">
								{j + 1}
							</span>
							<span className="min-w-0">{inline(it, `ol${k}-${j}`)}</span>
						</li>
					))}
				</ol>,
			);
			continue;
		}
		const buf: string[] = [];
		while (i < lines.length && lines[i].trim() && !/^(## |### |> |- |\d+\. )/.test(lines[i]) && !lines[i].trim().startsWith("|"))
			buf.push(lines[i++]);
		const text = buf.join(" ");
		const isFormula = /[=×÷−]/.test(text) && text.length < 90 && !/[.!?]$/.test(text.trim());
		out.push(
			isFormula ? (
				<p key={k++} className="my-3 rounded-lg bg-inset px-4 py-2.5 font-mono text-sm text-primary tabular-nums">
					{inline(text, `p${k}`)}
				</p>
			) : (
				<p key={k++} className="my-4 text-base leading-7 text-secondary">
					{inline(text, `p${k}`)}
				</p>
			),
		);
	}
	return <div className="min-w-0">{out}</div>;
}
