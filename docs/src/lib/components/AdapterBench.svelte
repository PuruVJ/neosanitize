<script lang="ts">
	import data from '../../../../packages/neosanitize/bench/adapters.json';
	import BenchBars from './BenchBars.svelte';

	const brand = 'var(--ns-clay)';
	const muted = 'var(--ns-rock)';
	const order = [
		{ key: 'ours', color: brand },
		{ key: 'parse5', color: 'var(--ns-sand)' },
		{ key: 'htmlparser2', color: muted },
	];
</script>

<div class="ns-bench">
	<blockquote>
		Same <code>Sanitizer</code>, same policy, only the parser changes. With the built-in parser
		(<code>ours</code>) as 1×, the geomean is <strong>{data.summary.parse5}×</strong> for
		<code>parse5</code> and <strong>{data.summary.htmlparser2}×</strong> for <code>htmlparser2</code>.
	</blockquote>
	<BenchBars scenarios={data.scenarios} {order} base="ours" ours={['ours']} />
	<p class="ns-bench-foot">
		<small
			>Generated {data.generatedAt.slice(0, 10)} · Node {data.node} · {data.msPerTask}ms/task ·
			tinybench · parse5 {data.versions.parse5}, htmlparser2 {data.versions.htmlparser2}.
			Reproduce with <code>pnpm bench:adapters</code>.</small
		>
	</p>
</div>
