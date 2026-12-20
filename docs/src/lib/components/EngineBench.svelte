<script lang="ts">
	import data from '../../../../packages/neosanitize/bench/three-way.json';
	import BenchBars from './BenchBars.svelte';

	const brand = 'var(--ns-clay)';
	const muted = 'var(--ns-rock)';
	const order = [
		{ key: 'original', color: muted },
		{ key: 'legacy', color: 'var(--ns-sand)' },
		{ key: 'modern', color: brand },
	];
</script>

<div class="ns-bench">
	<blockquote>
		With <code>sanitize-html</code> as 1×, the geomean comes out at
		<strong>{data.summary.legacy}×</strong> for <code>legacy</code> and
		<strong>{data.summary.modern}×</strong> for the main engine. So both beat the original.
	</blockquote>
	<BenchBars scenarios={data.scenarios} {order} base="original" ours={['legacy', 'modern']} />
	<p class="ns-bench-foot">
		<small
			>Generated {data.generatedAt.slice(0, 10)} · Node {data.node} · {data.msPerTask}ms/task ·
			tinybench. Reproduce with <code>pnpm bench:3way</code>.</small
		>
	</p>
</div>
