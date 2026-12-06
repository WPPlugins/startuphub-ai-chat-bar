/**
 * AI Chat Bar: a bar that floats at the foot of the page and opens into a sheet.
 * Tap it, swipe it up, or press "/" to open. No library, no jQuery.
 */
(function () {
	'use strict';
	var C = window.ASKDOCK;
	if (!C || document.getElementById('askdock')) return;
	var T = C.i18n || {};
	var history = [];
	var busy = false;
	var lastFocus = null;

	function el(tag, cls, text) {
		var n = document.createElement(tag);
		if (cls) n.className = cls;
		if (text != null) n.textContent = text;
		return n;
	}

	/** The readable text of the page: the article if the theme marks one, else the main area. */
	function pageText() {
		var root = document.querySelector('article') || document.querySelector('main') || document.querySelector('[role="main"]') || document.body;
		var clone = root.cloneNode(true);
		var drop = clone.querySelectorAll('script,style,noscript,nav,footer,form,iframe,svg,#askdock,[aria-hidden="true"]');
		for (var i = 0; i < drop.length; i++) drop[i].parentNode.removeChild(drop[i]);
		return (clone.innerText || clone.textContent || '').replace(/\s+\n/g, '\n').replace(/[ \t]+/g, ' ').trim().slice(0, 12000);
	}

	// The site owner picks the size the sheet opens at; the reader can expand it.
	var baseSize = C.size === 'half' || C.size === 'full' ? C.size : 'contained';
	var size = baseSize;
	var root = el('div', 'askdock askdock--' + (C.position || 'center') + ' askdock--size-' + size);
	root.id = 'askdock';

	var bar = el('button', 'askdock__bar');
	bar.type = 'button';
	bar.setAttribute('aria-haspopup', 'dialog');
	bar.setAttribute('aria-expanded', 'false');
	bar.appendChild(el('span', 'askdock__orb'));
	bar.appendChild(el('span', 'askdock__label', T.label));

	var scrim = el('div', 'askdock__scrim');
	var sheet = el('div', 'askdock__sheet');
	sheet.setAttribute('role', 'dialog');
	sheet.setAttribute('aria-modal', 'true');
	sheet.setAttribute('aria-label', T.label);
	sheet.hidden = true;

	var grip = el('div', 'askdock__grip');
	var head = el('div', 'askdock__head');
	var titleWrap = el('span', 'askdock__title-wrap');
	titleWrap.appendChild(el('span', 'askdock__orb'));
	titleWrap.appendChild(el('strong', 'askdock__title', T.label));
	head.appendChild(titleWrap);
	var tools = el('div', 'askdock__tools');
	var resize = el('button', 'askdock__resize');
	resize.type = 'button';
	function paintResize() {
		var full = size === 'full';
		var text = full ? (T.shrink || 'Shrink') : (T.expand || 'Expand to full page');
		resize.setAttribute('aria-label', text);
		resize.title = text;
		resize.setAttribute('aria-pressed', full ? 'true' : 'false');
		// The icon is drawn in CSS from aria-pressed, so it never depends on a font.
	}
	function setSize(next) {
		root.classList.remove('askdock--size-' + size);
		size = next;
		root.classList.add('askdock--size-' + size);
		sheet.style.transform = '';
		paintResize();
	}
	// A sheet that already opens full has nowhere to expand to: it shrinks to a card.
	resize.addEventListener('click', function () {
		setSize(size === 'full' ? (baseSize === 'full' ? 'contained' : baseSize) : 'full');
	});
	paintResize();
	var close = el('button', 'askdock__close', '×');
	close.type = 'button';
	close.setAttribute('aria-label', T.close);
	tools.appendChild(resize);
	tools.appendChild(close);
	head.appendChild(tools);

	var log = el('div', 'askdock__log');
	log.setAttribute('aria-live', 'polite');

	var chips = el('div', 'askdock__chips');
	var starters = C.singular && C.answers ? [T.summarise, T.keyPoints, T.explain] : [];
	starters.forEach(function (q) {
		var b = el('button', 'askdock__chip', q);
		b.type = 'button';
		b.addEventListener('click', function () { submit(q); });
		chips.appendChild(b);
	});

	var form = el('form', 'askdock__form');
	var input = el('input', 'askdock__input');
	input.type = 'text';
	input.setAttribute('aria-label', T.placeholder);
	input.placeholder = T.placeholder;
	input.maxLength = 400;
	input.autocomplete = 'off';
	var send = el('button', 'askdock__send', T.send);
	send.type = 'submit';

	// Web switch: only when the site owner allows web answers.
	var webOn = false;
	var webBtn = null;
	if (C.web) {
		webBtn = el('button', 'askdock__toggle', T.web);
		webBtn.type = 'button';
		webBtn.title = T.webTitle;
		webBtn.setAttribute('aria-pressed', 'false');
		webBtn.addEventListener('click', function () {
			webOn = !webOn;
			webBtn.setAttribute('aria-pressed', webOn ? 'true' : 'false');
			input.placeholder = webOn ? T.webOn : T.placeholder;
			input.focus();
		});
	}

	// Voice input: the reader's own browser turns speech into text.
	var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
	var micBtn = null;
	if (C.voice && Recognition) {
		micBtn = el('button', 'askdock__mic');
		micBtn.type = 'button';
		micBtn.setAttribute('aria-label', T.mic);
		micBtn.title = T.mic;
		var rec = null;
		micBtn.addEventListener('click', function () {
			if (rec) { rec.stop(); return; }
			rec = new Recognition();
			rec.lang = document.documentElement.lang || 'en-US';
			rec.interimResults = true;
			rec.maxAlternatives = 1;
			micBtn.classList.add('is-on');
			input.placeholder = T.listening;
			rec.onresult = function (ev) {
				var text = '';
				for (var i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
				input.value = text;
				if (ev.results[ev.results.length - 1].isFinal) { rec.stop(); submit(text); }
			};
			rec.onend = function () {
				micBtn.classList.remove('is-on');
				input.placeholder = webOn ? T.webOn : T.placeholder;
				rec = null;
			};
			rec.onerror = rec.onend;
			try { rec.start(); } catch (err) { rec.onend(); }
		});
	}

	if (webBtn) form.appendChild(webBtn);
	form.appendChild(input);
	if (micBtn) form.appendChild(micBtn);
	form.appendChild(send);

	sheet.appendChild(grip);
	sheet.appendChild(head);
	sheet.appendChild(log);
	sheet.appendChild(chips);
	sheet.appendChild(form);
	root.appendChild(scrim);
	root.appendChild(bar);
	root.appendChild(sheet);
	document.body.appendChild(root);

	function open() {
		if (!sheet.hidden) return;
		lastFocus = document.activeElement;
		sheet.hidden = false;
		root.classList.add('is-open');
		bar.setAttribute('aria-expanded', 'true');
		window.setTimeout(function () { input.focus(); }, 60);
	}

	function shut() {
		if (sheet.hidden) return;
		root.classList.remove('is-open');
		bar.setAttribute('aria-expanded', 'false');
		sheet.hidden = true;
		sheet.style.transform = '';
		if (lastFocus && lastFocus.focus) lastFocus.focus();
	}

	function bubble(kind, text) {
		var b = el('div', 'askdock__msg askdock__msg--' + kind, text);
		log.appendChild(b);
		log.scrollTop = log.scrollHeight;
		return b;
	}

	function results(list, heading) {
		if (!list || !list.length) return;
		var box = el('div', 'askdock__results');
		box.appendChild(el('p', 'askdock__results-head', heading));
		list.forEach(function (r) {
			var a = el('a', 'askdock__result');
			a.href = r.url;
			a.appendChild(el('span', 'askdock__result-title', r.title));
			if (r.excerpt) a.appendChild(el('span', 'askdock__result-text', r.excerpt));
			box.appendChild(a);
		});
		log.appendChild(box);
		log.scrollTop = log.scrollHeight;
	}

	/** The answer, with a copy button, its sources, the page to read next and follow-up questions. */
	function answerBlock(d) {
		var wrap = el('div', 'askdock__answer');
		var msg = el('div', 'askdock__msg askdock__msg--answer', d.answer);
		wrap.appendChild(msg);

		var tools = el('div', 'askdock__answer-tools');
		var copy = el('button', 'askdock__mini', T.copy);
		copy.type = 'button';
		copy.addEventListener('click', function () {
			var done = function () { copy.textContent = T.copied; window.setTimeout(function () { copy.textContent = T.copy; }, 1500); };
			if (navigator.clipboard) navigator.clipboard.writeText(d.answer).then(done, function () {});
		});
		tools.appendChild(copy);
		wrap.appendChild(tools);

		if (d.sources && d.sources.length) {
			var src = el('div', 'askdock__sources');
			src.appendChild(el('p', 'askdock__results-head', T.sources));
			d.sources.forEach(function (s, i) {
				var a = el('a', 'askdock__source askdock__source--' + (s.from || 'site'));
				a.href = s.url;
				if (s.from === 'web') { a.target = '_blank'; a.rel = 'noopener nofollow'; }
				a.appendChild(el('span', 'askdock__source-n', String(i + 1)));
				var body = el('span', 'askdock__source-body');
				body.appendChild(el('span', 'askdock__source-title', s.title));
				var host = '';
				try { host = new URL(s.url).hostname.replace(/^www\./, ''); } catch (e) { /* keep empty */ }
				body.appendChild(el('span', 'askdock__source-from', s.from === 'page' ? T.fromPage : s.from === 'web' ? host : T.fromSite));
				a.appendChild(body);
				src.appendChild(a);
			});
			wrap.appendChild(src);
		}

		if (d.next && d.next.url) {
			var nx = el('a', 'askdock__next');
			nx.href = d.next.url;
			nx.appendChild(el('span', 'askdock__next-kicker', T.readNext));
			nx.appendChild(el('span', 'askdock__next-title', d.next.title));
			wrap.appendChild(nx);
		}

		if (d.followups && d.followups.length) {
			var fu = el('div', 'askdock__followups');
			fu.setAttribute('aria-label', T.askNext);
			d.followups.forEach(function (q) {
				var b = el('button', 'askdock__chip', q);
				b.type = 'button';
				b.addEventListener('click', function () { fu.parentNode && fu.parentNode.removeChild(fu); submit(q); });
				fu.appendChild(b);
			});
			wrap.appendChild(fu);
		}

		log.appendChild(wrap);
		// Keep the start of the answer in view, not the bottom of the chips.
		log.scrollTop = Math.max(0, wrap.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 12);
	}

	function submit(question) {
		question = (question || '').trim();
		if (!question || busy) return;
		busy = true;
		chips.hidden = true;
		input.value = '';
		send.disabled = true;
		bubble('you', question);
		// The thinking orb: it turns while the answer is written, with the words beside it.
		var wait = bubble('wait', '');
		wait.appendChild(el('span', 'askdock__orb askdock__orb--thinking'));
		wait.appendChild(el('span', 'askdock__wait-text', webOn ? T.searching : T.thinking));
		// Earlier follow-up chips are spent once a new question is asked.
		var old = log.querySelectorAll('.askdock__followups');
		for (var o = 0; o < old.length; o++) old[o].parentNode.removeChild(old[o]);
		root.classList.add('is-thinking');
		log.scrollTop = log.scrollHeight;

		fetch(C.ask, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				question: question,
				mode: webOn ? 'web' : 'site',
				text: C.singular ? pageText() : '',
				title: document.title,
				url: window.location.href.split('#')[0],
				history: history.slice(-6)
			})
		})
			.then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
			.then(function (r) {
				wait.parentNode.removeChild(wait);
				var d = r.data || {};
				if (!r.ok) {
					bubble('note', d.message || T.failed);
					return;
				}
				if (d.answer) {
					answerBlock(d);
					history.push({ role: 'user', content: question });
					history.push({ role: 'assistant', content: d.answer });
				} else if (d.notice === 'unavailable') {
					bubble('note', T.unavailable);
				}
				if (d.results && d.results.length) results(d.results, T.onSite);
				else if (!d.answer) bubble('note', T.none);
			})
			.catch(function () {
				if (wait.parentNode) wait.parentNode.removeChild(wait);
				bubble('note', T.failed);
			})
			.then(function () {
				root.classList.remove('is-thinking');
				busy = false;
				send.disabled = false;
				input.focus();
			});
	}

	bar.addEventListener('click', open);
	close.addEventListener('click', shut);
	scrim.addEventListener('click', shut);
	form.addEventListener('submit', function (e) { e.preventDefault(); submit(input.value); });

	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !sheet.hidden) { shut(); return; }
		// "/" opens the bar, unless the reader is typing somewhere.
		if (e.key === '/' && sheet.hidden && !e.metaKey && !e.ctrlKey && !e.altKey) {
			var t = e.target;
			var tag = t && t.tagName ? t.tagName.toLowerCase() : '';
			if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;
			e.preventDefault();
			open();
		}
		// Keep Tab inside the open sheet.
		if (e.key === 'Tab' && !sheet.hidden) {
			var f = sheet.querySelectorAll('button:not([disabled]),input,a[href]');
			if (!f.length) return;
			var first = f[0];
			var last = f[f.length - 1];
			if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
			else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
		}
	});

	// Swipe up on the bar opens; drag the grip or the header down to close.
	var startY = null;
	bar.addEventListener('touchstart', function (e) { startY = e.touches[0].clientY; }, { passive: true });
	bar.addEventListener('touchmove', function (e) {
		if (startY !== null && startY - e.touches[0].clientY > 24) { startY = null; open(); }
	}, { passive: true });

	var dragY = null;
	function dragStart(e) { dragY = e.touches[0].clientY; }
	function dragMove(e) {
		if (dragY === null) return;
		var dy = e.touches[0].clientY - dragY;
		if (dy > 0) sheet.style.transform = 'translateY(' + dy + 'px)';
	}
	function dragEnd(e) {
		if (dragY === null) return;
		var dy = e.changedTouches[0].clientY - dragY;
		dragY = null;
		if (dy > 90) shut();
		else sheet.style.transform = '';
	}
	[grip, head].forEach(function (h) {
		h.addEventListener('touchstart', dragStart, { passive: true });
		h.addEventListener('touchmove', dragMove, { passive: true });
		h.addEventListener('touchend', dragEnd);
	});
})();
