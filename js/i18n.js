window.SecretLang = (() => {
  'use strict';

  const DEFAULT_LANG = 'en';
  const SUPPORTED = ['en', 'bg'];
  const QUERY_KEY = 'lang';
  const PAGE_ATTRIBUTES = ['aria-label', 'placeholder', 'alt', 'title', 'content', 'src'];
  const dictionaries = {};

  const lang = (() => {
    const asked = new URLSearchParams(location.search).get(QUERY_KEY);
    return SUPPORTED.includes(asked) ? asked : DEFAULT_LANG;
  })();

  function add(code, entries) {
    dictionaries[code] = entries;
  }

  function lookup(group, text) {
    const d = dictionaries[lang];
    return d && Object.prototype.hasOwnProperty.call(d[group], text) ? d[group][text] : text;
  }

  function t(text, values) {
    const out = lookup('text', text);
    if (!values) return out;
    return out.replace(/\{(\w+)\}/g, (all, name) => (Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : all));
  }

  function translateNode(node) {
    const raw = node.nodeValue;
    const text = raw.trim();
    if (!text) return;
    const done = lookup('page', text);
    if (done !== text) node.nodeValue = raw.replace(text, done);
  }

  function urlFor(code) {
    const url = new URL(location.href);
    if (code === DEFAULT_LANG) url.searchParams.delete(QUERY_KEY); else url.searchParams.set(QUERY_KEY, code);
    return url.toString();
  }

  function setupSwitch() {
    document.querySelectorAll('[data-lang]').forEach((link) => {
      const code = link.getAttribute('data-lang');
      if (code === lang) link.setAttribute('aria-current', 'true');
      link.addEventListener('click', (e) => {
        e.preventDefault();
        if (code !== lang) location.href = urlFor(code);
      });
    });
  }

  function translatePage() {
    document.documentElement.lang = lang;
    setupSwitch();
    if (lang === DEFAULT_LANG) return;
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(translateNode);
    for (const name of PAGE_ATTRIBUTES) {
      document.querySelectorAll('[' + name + ']').forEach((el) => {
        const value = el.getAttribute(name);
        const done = lookup('page', value.trim());
        if (done !== value.trim()) el.setAttribute(name, done);
      });
    }
  }

  function withLang(url) {
    if (lang === DEFAULT_LANG) return url;
    return url + (url.includes('?') ? '&' : '?') + QUERY_KEY + '=' + lang;
  }

  return { lang, add, t, translatePage, withLang };
})();
