/* CIPMEX — comportamiento compartido en todas las páginas del sitio.
   Un solo archivo para: header al hacer scroll, menú móvil (hamburguesa +
   acordeón de submenús), tarjetas que voltean con click/tap, botón
   "Leer más" de las semblanzas, y animación de aparición al hacer scroll. */
(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') { fn(); }
    else { document.addEventListener('DOMContentLoaded', fn); }
  }

  ready(function () {
    /* Header que se encoge al hacer scroll */
    var headerWrap = document.getElementById('headerWrap');
    if (headerWrap) {
      window.addEventListener('scroll', function () {
        if (window.scrollY > 20) { headerWrap.classList.add('scrolled'); }
        else { headerWrap.classList.remove('scrolled'); }
      });
    }

    /* Menú móvil: botón de hamburguesa */
    var toggle = document.getElementById('menuToggle');
    if (toggle && headerWrap) {
      toggle.addEventListener('click', function () {
        var abierto = headerWrap.classList.toggle('menu-abierto');
        toggle.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        if (!abierto) {
          headerWrap.querySelectorAll('.nav-item-dropdown.abierto').forEach(function (d) {
            d.classList.remove('abierto');
          });
        }
      });
    }

    /* Menú móvil: acordeón de "Sobre nosotros" / "Publicaciones" */
    document.querySelectorAll('.nav-item-dropdown').forEach(function (dd) {
      var span = dd.querySelector('span');
      if (!span) return;
      span.addEventListener('click', function (e) {
        if (window.innerWidth > 720) return;
        e.preventDefault();
        var estabaAbierto = dd.classList.contains('abierto');
        document.querySelectorAll('.nav-item-dropdown').forEach(function (d) {
          d.classList.remove('abierto');
        });
        if (!estabaAbierto) dd.classList.add('abierto');
      });
    });

    /* Tarjetas que voltean: click/tap además del hover de escritorio */
    document.querySelectorAll('.flip-outer').forEach(function (card) {
      card.addEventListener('click', function () {
        card.classList.toggle('flipped');
      });
    });

    /* Botón "Leer más" de las semblanzas */
    document.querySelectorAll('.semblanza-leermas').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var texto = btn.previousElementSibling;
        texto.classList.toggle('clamp');
        btn.textContent = texto.classList.contains('clamp') ? 'Leer más →' : 'Leer menos ←';
      });
    });

    /* Animación de aparición al hacer scroll (tarjetas de equipo/servicios) */
    var reveals = document.querySelectorAll('.persona-card, .servicio-item');
    if (reveals.length) {
      if (!('IntersectionObserver' in window)) {
        reveals.forEach(function (el) { el.classList.add('visible'); });
      } else {
        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.15 });
        reveals.forEach(function (el) { obs.observe(el); });
      }
    }

    /* Paginación de "Publicaciones recientes" en las páginas del equipo.
       Las tarjetas las arma cada página por su cuenta; aquí solo se vigila
       el contenedor (#semblanzaPubGrid) y, cuando hay más de POR_PAGINA,
       se muestran por grupos con botones. La página actual vive en la
       dirección (?pagina=2). Funciona igual en todas las páginas de equipo
       sin tocarlas. */
    var pubGrid = document.getElementById('semblanzaPubGrid');
    if (pubGrid) {
      var POR_PAGINA = 8;
      var pubNav = null;

      if (!document.getElementById('cipmex-paginacion-css')) {
        var estilo = document.createElement('style');
        estilo.id = 'cipmex-paginacion-css';
        estilo.textContent =
          '.paginacion{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin:44px 0 8px;}' +
          '.paginacion a,.paginacion span{display:inline-flex;align-items:center;justify-content:center;min-width:42px;height:42px;padding:0 14px;box-sizing:border-box;border:1px solid #d5dbe3;border-radius:8px;font-family:Inter,sans-serif;font-size:14px;font-weight:600;color:var(--azul,#1d4488);background:#fff;text-decoration:none;transition:background .15s,color .15s,border-color .15s;}' +
          '.paginacion a:hover{background:#eef2f8;border-color:var(--azul,#1d4488);}' +
          '.paginacion a.activa{background:var(--azul,#1d4488);border-color:var(--azul,#1d4488);color:#fff;}' +
          '.paginacion span.deshabilitada{opacity:.4;}' +
          '.paginacion span.puntos{border:none;background:none;min-width:auto;padding:0 4px;color:#6b7686;}' +
          '@media (max-width:560px){.paginacion a,.paginacion span{min-width:38px;height:38px;padding:0 10px;}}';
        document.head.appendChild(estilo);
      }

      var paginaDeLaDireccion = function (total) {
        var p = parseInt(new URLSearchParams(window.location.search).get('pagina'), 10);
        if (!p || p < 1) p = 1;
        if (p > total) p = total;
        return p;
      };

      var numerosDePagina = function (actual, total) {
        var out = [], i;
        if (total <= 7) {
          for (i = 1; i <= total; i++) out.push(i);
          return out;
        }
        var ini = Math.max(2, actual - 1), fin = Math.min(total - 1, actual + 1);
        out.push(1);
        if (ini > 2) out.push('…');
        for (i = ini; i <= fin; i++) out.push(i);
        if (fin < total - 1) out.push('…');
        out.push(total);
        return out;
      };

      var htmlPaginacion = function (actual, total) {
        var enlace = function (n, texto, clase, etiqueta) {
          return '<a href="?pagina=' + n + '" data-pag="' + n + '"' +
            (clase ? ' class="' + clase + '"' : '') +
            (clase === 'activa' ? ' aria-current="page"' : '') +
            (etiqueta ? ' aria-label="' + etiqueta + '"' : '') + '>' + texto + '</a>';
        };
        var h = '';
        h += actual > 1 ? enlace(actual - 1, '← Anterior', '', 'Página anterior')
                        : '<span class="deshabilitada">← Anterior</span>';
        numerosDePagina(actual, total).forEach(function (n) {
          h += n === '…' ? '<span class="puntos">…</span>'
                         : enlace(n, n, n === actual ? 'activa' : '', 'Página ' + n);
        });
        h += actual < total ? enlace(actual + 1, 'Siguiente →', '', 'Página siguiente')
                            : '<span class="deshabilitada">Siguiente →</span>';
        return h;
      };

      var mostrarPagina = function (pagina, desplazar) {
        var tarjetas = Array.prototype.slice.call(pubGrid.children);
        var total = Math.ceil(tarjetas.length / POR_PAGINA);
        if (total <= 1) {
          tarjetas.forEach(function (t) { t.style.display = ''; });
          if (pubNav) pubNav.innerHTML = '';
          return;
        }
        if (pagina > total) pagina = total;
        tarjetas.forEach(function (t, i) {
          t.style.display = (i >= (pagina - 1) * POR_PAGINA && i < pagina * POR_PAGINA) ? '' : 'none';
        });
        if (!pubNav) {
          pubNav = document.createElement('nav');
          pubNav.className = 'paginacion';
          pubNav.setAttribute('aria-label', 'Paginación');
          pubGrid.parentNode.insertBefore(pubNav, pubGrid.nextSibling);
          pubNav.addEventListener('click', function (e) {
            var a = e.target.closest ? e.target.closest('a[data-pag]') : null;
            if (!a) return;
            e.preventDefault();
            var n = parseInt(a.getAttribute('data-pag'), 10);
            window.history.pushState({}, '', n === 1 ? window.location.pathname : ('?pagina=' + n));
            mostrarPagina(n, true);
          });
        }
        pubNav.innerHTML = htmlPaginacion(pagina, total);
        if (desplazar) {
          window.scrollTo({ top: pubGrid.getBoundingClientRect().top + window.pageYOffset - 140, behavior: 'smooth' });
        }
      };

      var preparar = function () {
        var total = Math.ceil(pubGrid.children.length / POR_PAGINA);
        mostrarPagina(paginaDeLaDireccion(Math.max(total, 1)), false);
      };

      /* Solo cuenta cuando se agregan o quitan tarjetas (no cuando se ocultan). */
      new MutationObserver(preparar).observe(pubGrid, { childList: true });
      window.addEventListener('popstate', preparar);
      preparar();
    }
  });
})();
