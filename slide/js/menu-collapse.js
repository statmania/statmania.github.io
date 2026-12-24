// Collapsible slide menu: each `#` entry folds the `##` entries under it.
(function () {
  const ITEMS = 'li.slide-menu-item, li.slide-menu-item-vertical';

  function build() {
    const list = document.querySelector('.slide-menu-panel[data-panel="Slides"] > .slide-menu-items');
    if (!list || list.dataset.collapsible) return !!list;
    list.dataset.collapsible = 'true';
    list.closest('.slide-menu').classList.add('sm-tree');

    const groups = new Map(); // child li -> its parent's toggle function
    let parent = null, kids = [];

    function close() {
      if (!parent || !kids.length) return;
      const head = parent, children = kids;
      const set = open => {
        head.classList.toggle('sm-open', open);
        head.setAttribute('aria-expanded', open);
        children.forEach(li => li.classList.toggle('sm-folded', !open));
      };
      head.classList.add('sm-parent');
      head.insertAdjacentHTML('afterbegin', '<span class="sm-arrow" aria-hidden="true"></span>');
      head.smSet = set;
      children.forEach(li => groups.set(li, set));
      set([head, ...children].some(li => li.classList.contains('active')));
    }

    list.querySelectorAll(ITEMS).forEach(li => {
      if (li.classList.contains('slide-menu-item')) {
        close();
        parent = li;
        kids = [];
      } else {
        kids.push(li);
      }
    });
    close();

    // Clicking a `#` row folds/unfolds it. Unfolding also shows its slide; the menu stays open.
    list.addEventListener('click', e => {
      const head = e.target.closest('li.sm-parent');
      if (!head) return;
      e.preventDefault();
      e.stopPropagation();
      const open = !head.classList.contains('sm-open');
      head.smSet(open);
      if (open) Reveal.slide(Number(head.dataset.slideH), 0);
    }, true);

    // Never leave the current or keyboard-selected slide hidden inside a folded group.
    new MutationObserver(records => records.forEach(({ target }) => {
      if (groups.has(target) && target.classList.contains('sm-folded') &&
          (target.classList.contains('active') || target.classList.contains('selected'))) {
        groups.get(target)(true);
      }
    })).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
    return true;
  }

  // The menu plugin builds its list after reveal.js is ready.
  document.querySelector('.reveal').addEventListener('menu-ready', build);
  build();
})();
