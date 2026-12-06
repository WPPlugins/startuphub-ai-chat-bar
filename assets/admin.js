/**
 * AI Chat Bar admin: the side tabs. The open tab is kept in the address (#appearance)
 * so a save comes back to the same place.
 */
(function () {
	'use strict';
	var root = document.querySelector('.askdock-admin');
	if (!root) return;
	var tabs = root.querySelectorAll('[data-askdock-tab]');
	var panels = root.querySelectorAll('[data-askdock-panel]');
	var save = root.querySelector('[data-askdock-save]');
	var form = root.querySelector('.askdock-form');

	function show(key, focus) {
		var found = false;
		for (var i = 0; i < panels.length; i++) {
			var on = panels[i].getAttribute('data-askdock-panel') === key;
			panels[i].hidden = !on;
			if (on) found = true;
		}
		if (!found) return show('dashboard', focus);
		for (var j = 0; j < tabs.length; j++) {
			var sel = tabs[j].getAttribute('data-askdock-tab') === key;
			tabs[j].setAttribute('aria-selected', sel ? 'true' : 'false');
			tabs[j].tabIndex = sel ? 0 : -1;
			if (sel && focus) tabs[j].focus();
		}
		// The dashboard has nothing to save.
		if (save) save.hidden = key === 'dashboard';
		if (form) {
			var ref = form.querySelector('input[name="_wp_http_referer"]');
			if (ref) ref.value = ref.value.split('#')[0] + '#' + key;
		}
		if (window.history && window.history.replaceState) window.history.replaceState(null, '', '#' + key);
	}

	root.addEventListener('click', function (e) {
		var t = e.target.closest ? e.target.closest('[data-askdock-tab],[data-askdock-goto]') : null;
		if (!t) return;
		e.preventDefault();
		show(t.getAttribute('data-askdock-tab') || t.getAttribute('data-askdock-goto'), false);
	});

	// Arrow keys move between the tabs, as a tab list should.
	root.addEventListener('keydown', function (e) {
		if (!e.target.hasAttribute || !e.target.hasAttribute('data-askdock-tab')) return;
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		var list = Array.prototype.slice.call(tabs);
		var i = list.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1);
		if (i < 0) i = list.length - 1;
		if (i >= list.length) i = 0;
		show(list[i].getAttribute('data-askdock-tab'), true);
	});

	show((window.location.hash || '').replace('#', '') || 'dashboard', false);
})();
