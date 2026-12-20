<script lang="ts">
	// One bar chart per scenario: ops/sec for each contender, and a tag on the fastest.
	// Pure markup, rendered on the server: no client JS.
	type Scenario = { name: string; description?: string; bytes: number; ops: Record<string, number> };

	let {
		scenarios,
		order,
		base,
		ours,
		labels = { original: 'sanitize-html' },
	}: {
		scenarios: Scenario[];
		/** contenders, brand color first fading to muted last */
		order: { key: string; color: string }[];
		/** the 1.00× contender the multipliers are relative to */
		base: string;
		/** contenders that get the neosanitize logo */
		ours: string[];
		/** display names, where they differ from the key */
		labels?: Record<string, string>;
	} = $props();

	const fmtOps = (n: number) => {
		if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
		if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'K';
		return String(Math.round(n));
	};
	const fmtBytes = (b: number) =>
		b >= 1024 ? (b / 1024).toFixed(b >= 1024 * 100 ? 0 : 1) + ' KB' : b + ' B';

	const suites = $derived(
		scenarios.map((s) => {
			const vals = order.map((o) => s.ops[o.key] ?? 0);
			const max = Math.max(...vals, 1);
			const winner = vals.indexOf(Math.max(...vals));
			return {
				name: s.name,
				desc: [s.description, fmtBytes(s.bytes)].filter(Boolean).join(' · '),
				rows: order.map((o, i) => ({
					key: o.key,
					color: o.color,
					logo: ours.includes(o.key),
					pct: Math.max(2, (vals[i] / max) * 100),
					ops: fmtOps(vals[i]),
					mult: o.key !== base && s.ops[base] ? +(vals[i] / s.ops[base]).toFixed(2) : null,
					fastest: i === winner,
				})),
			};
		}),
	);
</script>

{#each suites as s (s.name)}
	<div class="ns-bench-suite">
		<div class="ns-bench-head">
			<span class="ns-bench-name">{s.name}</span>
			<span class="ns-bench-desc">{s.desc}</span>
		</div>
		{#each s.rows as row (row.key)}
			<div class={['ns-bench-row', row.fastest && 'win']}>
				<span class="ns-bench-lib">
					{#if row.logo}<img src="/logo.svg" class="ns-bench-logo" alt="" />{/if}{labels[row.key] ?? row.key}
				</span>
				<span class="ns-bench-track">
					<span class="ns-bench-fill" style:width="{row.pct}%" style:--bar={row.color}></span>
				</span>
				<span class="ns-bench-val">
					{row.ops} ops/s{#if row.mult !== null}<span class="ns-bench-x">{` · ${row.mult}×`}</span
						>{/if}{#if row.fastest}<span class="ns-bench-win">fastest</span>{/if}
				</span>
			</div>
		{/each}
	</div>
{/each}

<style>
	/* each bar is a strip of the homepage's ground: the colour of its layer, scored with fine lines */
	.ns-bench-suite {
		margin: 0 0 1.6rem;
	}
	.ns-bench-head {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0.3rem 0.7rem;
		border-bottom: 1px solid var(--ns-rule);
		padding-bottom: 0.35rem;
		margin-bottom: 0.6rem;
	}
	.ns-bench-name {
		font-family: var(--ns-mono);
		font-weight: 500;
		font-size: 0.9rem;
		color: var(--ns-ink);
	}
	.ns-bench-desc {
		font-family: var(--ns-mono);
		font-size: 0.75rem;
		color: var(--ns-ink-3);
	}
	.ns-bench-row {
		display: grid;
		grid-template-columns: 8.5rem minmax(0, 1fr) 12.5rem;
		align-items: center;
		gap: 0.75rem;
		margin: 0.35rem 0;
	}
	.ns-bench-lib {
		display: flex;
		align-items: center;
		font-family: var(--ns-mono);
		font-size: 0.82rem;
		color: var(--ns-ink-2);
		white-space: nowrap;
	}
	.ns-bench-logo {
		width: 1.15em;
		height: 1.15em;
		margin-right: 0.45em;
		flex: none;
	}
	.win .ns-bench-lib {
		color: var(--ns-ink);
		font-weight: 500;
	}
	.ns-bench-track {
		position: relative;
		height: 14px;
		border-bottom: 1px solid var(--ns-hair);
	}
	.ns-bench-fill {
		position: absolute;
		inset: 0 auto 0 0;
		background:
			repeating-linear-gradient(to bottom, transparent 0 3px, rgba(0, 0, 0, 0.16) 3px 4px),
			var(--bar);
		border: 1px solid color-mix(in srgb, var(--bar) 60%, var(--ns-ink));
	}
	.ns-bench-val {
		font-family: var(--ns-mono);
		font-size: 0.8rem;
		white-space: nowrap;
		text-align: right;
		color: var(--ns-ink-2);
	}
	.ns-bench-x {
		color: var(--ns-clay-text);
		font-weight: 500;
	}
	.ns-bench-win {
		display: inline-block;
		margin-left: 0.5em;
		padding: 0 0.35em;
		border: 1px solid var(--ns-clay);
		color: var(--ns-clay-text);
		font-size: 0.7rem;
	}
	@media (max-width: 640px) {
		.ns-bench-row {
			grid-template-columns: 6.5rem 1fr;
			gap: 0.2rem 0.5rem;
		}
		.ns-bench-val {
			grid-column: 2;
			text-align: left;
		}
	}
</style>
