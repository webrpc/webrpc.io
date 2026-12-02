<script lang="ts">
	import { authors, contributors } from './data';
</script>

<section
	id="credits"
	class="mx-auto flex max-w-[1120px] flex-wrap items-start gap-x-14 gap-y-10 px-6 pt-14 pb-6"
>
	<div class="flex min-w-0 flex-[1_1_400px] flex-col gap-4">
		<h2 class="m-0 text-[26px] leading-[1.2] font-semibold text-fg">Authors</h2>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="overflow-x-auto" role="region" aria-label="Authors" tabindex="0">
			<table class="w-full border-collapse">
				<thead>
					<tr>
						<th
							class="border-b border-line px-3.5 py-2.5 text-left text-[14px] font-medium text-muted"
						>
							Name
						</th>
						<th
							class="border-b border-line px-3.5 py-2.5 text-left text-[14px] font-medium text-muted"
						>
							GitHub
						</th>
						<th
							class="border-b border-line px-3.5 py-2.5 text-right text-[14px] font-medium text-muted"
						>
							Commits
						</th>
					</tr>
				</thead>
				<tbody>
					{#each authors as author (author.github)}
						<tr>
							<td class="border-b border-line px-3.5 py-2.5">{author.name}</td>
							<td class="border-b border-line px-3.5 py-2.5">
								<a href="https://github.com/{author.github}" class="text-accent-strong underline">
									@{author.github}
								</a>
							</td>
							<td class="border-b border-line px-3.5 py-2.5 text-right text-body tabular-nums">
								{author.commits}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<h2 class="m-0 mt-6 text-[26px] leading-[1.2] font-semibold text-fg">
			Standing on Twirp and gRPC
		</h2>
		<p class="m-0 text-body">
			Thank you to the <a
				href="https://github.com/twitchtv/twirp"
				class="text-accent-strong underline"
			>
				Twirp authors
			</a>. Much of the webrpc Go library comes from the Twirp project.
		</p>
		<p class="m-0 text-body">
			Thank you to the <a href="https://grpc.io" class="text-accent-strong underline">
				gRPC authors
			</a> for the overall architecture: generating the bindings between client and server from one common
			schema.
		</p>
	</div>
	<div class="flex min-w-0 flex-[1_1_400px] flex-col gap-4">
		<h2 class="m-0 text-[26px] leading-[1.2] font-semibold text-fg">Contributors</h2>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="overflow-x-auto" role="region" aria-label="Contributors" tabindex="0">
			<table class="w-full border-collapse">
				<thead>
					<tr>
						<th
							class="border-b border-line px-3.5 py-2.5 text-left text-[14px] font-medium text-muted"
						>
							Name
						</th>
						<th
							class="border-b border-line px-3.5 py-2.5 text-left text-[14px] font-medium text-muted"
						>
							GitHub
						</th>
						<th
							class="border-b border-line px-3.5 py-2.5 text-right text-[14px] font-medium text-muted"
						>
							Commits
						</th>
					</tr>
				</thead>
				<tbody>
					{#each contributors as person (person.github)}
						<tr>
							<td class="border-b border-line px-3.5 py-2.5">{person.name || person.github}</td>
							<td class="border-b border-line px-3.5 py-2.5">
								<a href="https://github.com/{person.github}" class="text-accent-strong underline">
									@{person.github}
								</a>
							</td>
							<td class="border-b border-line px-3.5 py-2.5 text-right text-body tabular-nums">
								{person.commits}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="m-0 text-body">
			See everyone on the <a
				href="https://github.com/webrpc/webrpc/graphs/contributors"
				class="text-accent-strong underline"
			>
				Contributors page
			</a>.
		</p>
	</div>
</section>
