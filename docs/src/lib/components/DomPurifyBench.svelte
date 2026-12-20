<script lang="ts">
	import data from '../../../../packages/neosanitize/bench/dompurify.json';
	import BenchBars from './BenchBars.svelte';

	const brand = 'var(--ns-clay)';
	const muted = 'var(--ns-rock)';
	const order = [
		{ key: 'neosanitize', color: brand },
		{ key: 'dompurify', color: muted },
	];
	const labels = { dompurify: 'DOMPurify' };
	const runs = [
		{ key: 'node', title: 'In Node, where DOMPurify runs on jsdom', run: data.node },
		{ key: 'browser', title: 'In Chromium, with the browser build', run: data.browser },
	];
</script>

{#each runs as { key, title, run } (key)}
	<div class="ns-bench">
		<blockquote>
			<strong>{title}.</strong> With DOMPurify as 1×, neosanitize comes out at
			<strong>{run.summary.neosanitize}×</strong> (geomean).
		</blockquote>
		<BenchBars scenarios={run.scenarios} {order} base="dompurify" ours={['neosanitize']} {labels} />
		<p class="ns-bench-foot">
			<small
				>Generated {run.generatedAt.slice(0, 10)} · {run.runtime} · DOMPurify {run.versions
					.dompurify}{#if key === 'node'}{` · jsdom ${data.node.versions.jsdom}`}{/if} · {run.msPerTask}ms/task
				· tinybench. Reproduce with <code>pnpm bench:dompurify</code>.</small
			>
		</p>
	</div>
{/each}
