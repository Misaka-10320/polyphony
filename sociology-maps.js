// Enhancement for pre-rendered, bilingual chapter maps. No dependencies.
// All map content and native details remain readable when JavaScript is unavailable.
(() => {
  'use strict';
  document.querySelectorAll('[data-chapter-map]').forEach(map => {
    map.querySelectorAll('[data-map-action]').forEach(button => {
      button.addEventListener('click', () => {
        const expand = button.dataset.mapAction === 'expand';
        map.querySelectorAll('details').forEach(details => { details.open = expand; });
      });
    });
  });
})();
