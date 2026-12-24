// Slidetree: collapsible, movable version of the reveal.js slide menu.
window.RevealSlideTree = window.RevealSlideTree || function () {
  const ITEMS = 'li.slide-menu-item, li.slide-menu-item-vertical';
  const STORE = 'slidetree-side';

  function fold(deck, list) {
    const groups = new Map(); // child li -> opens its group
    let head = null, kids = [];

    function close() {
      if (!head || !kids.length) return;
      const parent = head, children = kids;
      const set = open => {
        parent.classList.toggle('st-open', open);
        parent.setAttribute('aria-expanded', open);
        children.forEach(li => li.classList.toggle('st-folded', !open));
      };
      parent.classList.add('st-parent');
      parent.insertAdjacentHTML('afterbegin', '<span class="st-arrow" aria-hidden="true"></span>');
      parent.stSet = set;
      children.forEach(li => groups.set(li, set));
      set([parent, ...children].some(li => li.classList.contains('active')));
    }

    list.querySelectorAll(ITEMS).forEach(li => {
      if (li.classList.contains('slide-menu-item')) {
        close();
        head = li;
        kids = [];
      } else {
        kids.push(li);
      }
    });
    close();

    // Clicking a parent folds/unfolds it. Unfolding also shows its slide; the menu stays open.
    list.addEventListener('click', e => {
      const parent = e.target.closest('li.st-parent');
      if (!parent) return;
      e.preventDefault();
      e.stopPropagation();
      const open = !parent.classList.contains('st-open');
      parent.stSet(open);
      if (open) deck.slide(Number(parent.dataset.slideH), 0);
    }, true);

    // Never leave the current or keyboard-selected slide hidden inside a folded group.
    new MutationObserver(records => records.forEach(({ target }) => {
      if (groups.has(target) && target.classList.contains('st-folded') &&
          (target.classList.contains('active') || target.classList.contains('selected'))) {
        groups.get(target)(true);
      }
    })).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  // On-screen switch that brings the menu to the other side and opens it, for large touch screens.
  // It sits on the side opposite the menu; the two buttons swap places.
  function addSwitch(reveal, menu) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'st-switch';

    const place = side => {
      const right = side === 'right';
      menu.classList.toggle('slide-menu--left', !right);
      menu.classList.toggle('slide-menu--right', right);
      reveal.classList.toggle('st-menu-right', right);
      button.textContent = right ? '\u2190\u2630' : '\u2630\u2192';
      button.title = 'Move menu to the ' + (right ? 'left' : 'right');
      button.setAttribute('aria-label', button.title);
    };
    button.addEventListener('click', () => {
      const side = menu.classList.contains('slide-menu--left') ? 'right' : 'left';
      place(side);
      button.blur(); // so that space still advances the slides
      reveal.querySelector('.slide-menu-button a').click(); // and open it there
      try { localStorage.setItem(STORE, side); } catch (e) { /* storage blocked */ }
    });
    reveal.appendChild(button);

    let saved = null;
    try { saved = localStorage.getItem(STORE); } catch (e) { /* storage blocked */ }
    const initial = menu.classList.contains('slide-menu--right') ? 'right' : 'left';
    place(saved === 'left' || saved === 'right' ? saved : initial);
  }

  // Take the menu colours from the slides as rendered, so any theme or custom CSS is followed.
  function followTheme(reveal, menu) {
    const probe = document.createElement('div');
    probe.className = 'slides';
    probe.style.display = 'none';
    probe.innerHTML = '<a href="#">a</a><h2>h</h2>';
    reveal.appendChild(probe);

    const clear = c => !c || c === 'transparent' || /^rgba\(.*,\s*0\)$/.test(c);
    // A theme may paint a solid colour or only a gradient; for a gradient, use its last colour.
    const bg = [reveal.closest('.reveal-viewport'), document.body, document.documentElement]
      .filter(Boolean)
      .map(el => {
        const style = getComputedStyle(el);
        if (!clear(style.backgroundColor)) return style.backgroundColor;
        const stops = style.backgroundImage.match(/rgba?\([^)]*\)/g) || [];
        return stops.filter(c => !clear(c)).pop();
      })
      .find(Boolean) || 'rgb(255, 255, 255)';
    const text = getComputedStyle(reveal).color;
    const accent = getComputedStyle(probe.querySelector('a')).color;
    const h2 = getComputedStyle(probe.querySelector('h2'));
    // gradient headings have transparent text
    const head = clear(h2.color) || clear(h2.webkitTextFillColor) ? accent : h2.color;
    probe.remove();

    const root = document.documentElement.style;
    Object.entries({ bg, text, accent, head })
      .forEach(([name, value]) => root.setProperty('--st-theme-' + name, value));

    // the toolbar icons are white images, so invert them on a light background
    const [r, g, b] = (bg.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
    menu.classList.toggle('st-light', 0.299 * r + 0.587 * g + 0.114 * b > 140);
  }

  return {
    id: 'slidetree',
    init(deck) {
      const build = () => {
        const root = deck.getRevealElement().parentElement || document;
        const list = root.querySelector('.slide-menu-panel[data-panel="Slides"] > .slide-menu-items');
        if (!list || list.dataset.slidetree) return;
        list.dataset.slidetree = 'true';
        const menu = list.closest('.slide-menu');
        menu.classList.add('st-tree');
        followTheme(deck.getRevealElement(), menu);
        fold(deck, list);
        addSwitch(deck.getRevealElement(), menu);
      };
      // The menu plugin builds its list after reveal.js is ready.
      deck.getRevealElement().addEventListener('menu-ready', build);
      deck.on('ready', build);
    }
  };
};
