/*
  La Vetrina delle Bontà — script del sito.
  Poco e dichiarato: menu mobile (già utilizzabile senza JS via <details>), la voce di menu della
  sezione a schermo. La mappa di Google è un iframe scritto direttamente in index.html.
  Nessun cookie proprio, nessuna libreria esterna. La comparsa dell'apertura (m-enter) e il momento
  "word-highlight" sono gestiti dallo script in <head> e da assets/moments/moments.js (il kit della
  skill, copiato in locale (vedi DESIGN.md §3, nota di cantiere): qui non li duplichiamo.
*/
(function () {
  'use strict';
  var html = document.documentElement;
  html.classList.add('has-js');

  /* ---------- Chiudi il menu mobile quando si sceglie una voce ---------- */
  var navMobile = document.querySelector('.nav-mobile');
  if (navMobile) {
    navMobile.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { navMobile.removeAttribute('open'); });
    });
  }

  /* ---------- Comparsa dei blocchi allo scorrimento ----------
     Gruppi in ordine di lettura: i blocchi dello stesso gruppo affiancati (foto e testo,
     dati e mappa) entrano uno dopo l'altro con un piccolo ritardo. */
  var revealGroups = [
    '.section__head',
    '.craft__media, .craft__text',
    '.storia__text, .storia__figure',
    '.orders__table, .orders__figure',
    '.orders__cta',
    '.visit__info, .visit__map',
    '.footer__grid > *'
  ];
  var revealImages = '.craft__media, .storia__figure, .orders__figure';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealIO.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });

    revealGroups.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (el) {
        // ciò che è già a schermo al caricamento resta fermo: niente sparizione e ricomparsa
        if (el.getBoundingClientRect().top < window.innerHeight) return;
        var row = el.parentElement;
        var index = Array.prototype.indexOf.call(row.children, el);
        // il ritardo vale solo fra blocchi affiancati: in colonna (mobile) entrano uno per volta
        var sideBySide = index > 0 && row.children[index - 1].getBoundingClientRect().top === el.getBoundingClientRect().top;
        if (sideBySide) { el.style.setProperty('--reveal-delay', '140ms'); }
        // le foto entrano dal lato in cui stanno (destra o sinistra). Su mobile sono a tutta
        // larghezza: entrano dal lato che hanno su desktop (le righe alternate da sinistra)
        var side = '';
        if (el.matches(revealImages)) {
          var box = el.getBoundingClientRect();
          if (box.width < window.innerWidth * 0.7) {
            side = (box.left + box.width / 2) > window.innerWidth / 2 ? 'right' : 'left';
          } else {
            side = el.closest('.craft--reverse') ? 'left' : 'right';
          }
        }
        el.setAttribute('data-reveal', side);
        revealIO.observe(el);
      });
    });
  }

  /* ---------- Voce di menu della sezione a schermo ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));
  var sections = navLinks
    .map(function (a) {
      var id = (a.getAttribute('href') || '').replace('#', '');
      var sec = id && document.getElementById(id);
      return sec ? { link: a, el: sec } : null;
    })
    .filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    var setCurrent = function (id) {
      navLinks.forEach(function (a) {
        a.classList.toggle('is-current', a.getAttribute('href') === '#' + id);
      });
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { setCurrent(entry.target.id); }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { io.observe(s.el); });
  }
})();
