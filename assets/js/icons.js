'use strict';
/* Local stand-in for <ion-icon name="..."> (Ionicons, MIT).
   Loads SVGs from assets/icons/ instead of unpkg.com, which is unreliable in mainland China.
   To add an icon, copy its SVG from the ionicons package (dist/svg) into assets/icons/. */
(() => {
  const cache = new Map();
  const load = name => {
    if (!cache.has(name)) {
      cache.set(name, fetch(`./assets/icons/${name}.svg`)
        .then(response => (response.ok ? response.text() : ''))
        .catch(() => ''));
    }
    return cache.get(name);
  };
  class LocalIcon extends HTMLElement {
    static get observedAttributes() { return ['name']; }
    connectedCallback() { this.render(); }
    attributeChangedCallback() { if (this.isConnected) this.render(); }
    async render() {
      const name = this.getAttribute('name');
      if (!name) return;
      this.setAttribute('aria-hidden', 'true');
      const svg = await load(name);
      if (this.getAttribute('name') !== name) return;
      this.innerHTML = svg.replace(/<title>.*?<\/title>/, '');
    }
  }
  if (!customElements.get('ion-icon')) customElements.define('ion-icon', LocalIcon);
})();
