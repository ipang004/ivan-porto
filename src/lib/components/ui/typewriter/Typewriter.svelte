<script lang="ts">
	let {
		words,
		typeSpeed = 70,
		deleteSpeed = 38,
		pause = 1600,
		class: className = ''
	}: {
		words: string[];
		typeSpeed?: number;
		deleteSpeed?: number;
		pause?: number;
		class?: string;
	} = $props();

	let text = $state('');

	$effect(() => {
		if (!words.length) return;

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			text = words[0];
			return;
		}

		let wordIndex = 0;
		let charIndex = 0;
		let deleting = false;
		let timer: ReturnType<typeof setTimeout>;

		function tick() {
			// Idle while the tab is hidden: zero CPU in background
			if (document.hidden) {
				timer = setTimeout(tick, 500);
				return;
			}

			const word = words[wordIndex];

			if (!deleting) {
				charIndex++;
				text = word.slice(0, charIndex);
				if (charIndex === word.length) {
					deleting = true;
					timer = setTimeout(tick, pause);
					return;
				}
				timer = setTimeout(tick, typeSpeed);
			} else {
				charIndex--;
				text = word.slice(0, charIndex);
				if (charIndex === 0) {
					deleting = false;
					wordIndex = (wordIndex + 1) % words.length;
					timer = setTimeout(tick, 280);
					return;
				}
				timer = setTimeout(tick, deleteSpeed);
			}
		}

		text = '';
		timer = setTimeout(tick, 600);
		return () => clearTimeout(timer);
	});
</script>

<span class={className} aria-label={words.join(', ')}>
	<span aria-hidden="true">{text}</span><span class="typewriter-caret" aria-hidden="true"></span>
</span>
