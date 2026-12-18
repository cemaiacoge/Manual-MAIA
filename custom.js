/* Manual MAIA (CGE/MG) - Scripts de interface */
(function () {
  "use strict";

  const MAIA_MENU_KEY = "maia-sidebar-collapsed";
  const DESKTOP_BREAKPOINT = 1220;

  function lerEstadoMenu() {
    try {
      return localStorage.getItem(MAIA_MENU_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function salvarEstadoMenu(recolhido) {
    try {
      localStorage.setItem(MAIA_MENU_KEY, recolhido ? "1" : "0");
    } catch (e) {
      /* Armazenamento bloqueado: segue sem persistir */
    }
  }

  function estaRecolhido() {
    return document.documentElement.classList.contains("maia-sidebar-collapsed");
  }

  function sincronizarDrawerNativo(recolhido) {
    const drawerCheckbox = document.querySelector("#__drawer");
    if (!drawerCheckbox) return;

    if (window.innerWidth >= DESKTOP_BREAKPOINT) {
      drawerCheckbox.checked = false;
    } else if (recolhido) {
      drawerCheckbox.checked = false;
    }
  }

  function atualizarBotaoMenu() {
    const btn = document.querySelector(".maia-sidebar-toggle");
    if (!btn) return;

    const recolhido = estaRecolhido();
    const rotulo = recolhido ? "Expandir menu lateral" : "Recolher menu lateral";
    btn.setAttribute("aria-expanded", String(!recolhido));
    btn.setAttribute("aria-label", rotulo);
    btn.setAttribute("title", rotulo);
  }

  function limparEstilosInlineMenu() {
    const sidebar = document.querySelector(".md-sidebar--primary");
    const sidebarInner = document.querySelector(".md-sidebar--primary .md-sidebar__inner");
    const scrollwrap = document.querySelector(".md-sidebar--primary .md-sidebar__scrollwrap");

    if (sidebar) {
      sidebar.style.transform = "";
      sidebar.style.left = "";
      sidebar.style.width = "";
      sidebar.style.minWidth = "";
      sidebar.style.maxWidth = "";
    }

    if (sidebarInner) {
      sidebarInner.style.top = "";
      sidebarInner.style.height = "";
      sidebarInner.style.maxHeight = "";
    }

    if (scrollwrap) {
      scrollwrap.style.height = "";
      scrollwrap.style.maxHeight = "";
      scrollwrap.style.overflowY = "";
    }
  }

  function ajustarAlturaMenuLateral() {
    const sidebarInner = document.querySelector(".md-sidebar--primary .md-sidebar__inner");
    const scrollwrap = document.querySelector(".md-sidebar--primary .md-sidebar__scrollwrap");
    const header = document.querySelector(".md-header");

    if (!sidebarInner) return;

    if (window.innerWidth < DESKTOP_BREAKPOINT || estaRecolhido()) {
      limparEstilosInlineMenu();
      return;
    }

    const headerBottom = header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 56;
    const alturaDisponivel = Math.max(240, window.innerHeight - headerBottom);

    sidebarInner.style.top = headerBottom + "px";
    sidebarInner.style.height = alturaDisponivel + "px";
    sidebarInner.style.maxHeight = alturaDisponivel + "px";

    if (scrollwrap) {
      scrollwrap.style.height = "100%";
      scrollwrap.style.maxHeight = alturaDisponivel + "px";
      scrollwrap.style.overflowY = "auto";
    }
  }

  function alternarMenuLateral() {
    const recolhido = document.documentElement.classList.toggle("maia-sidebar-collapsed");
    salvarEstadoMenu(recolhido);
    sincronizarDrawerNativo(recolhido);
    atualizarBotaoMenu();
    ajustarAlturaMenuLateral();
  }

  function inserirBotaoMenuLateral() {
    const headerInner = document.querySelector(".md-header__inner");
    if (!headerInner) return;

    if (!document.querySelector(".maia-sidebar-toggle")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "maia-sidebar-toggle";
      btn.setAttribute("aria-controls", "maia-menu-lateral");
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<rect x="3" y="4" width="18" height="16" rx="2"/>' +
          '<line x1="9" y1="4" x2="9" y2="20"/>' +
          '<polyline class="maia-ico-close" points="16 9 13 12 16 15"/>' +
          '<polyline class="maia-ico-open" points="13 9 16 12 13 15"/>' +
        "</svg>";
      btn.addEventListener("click", alternarMenuLateral);
      headerInner.insertBefore(btn, headerInner.firstChild);
    }

    const sidebar = document.querySelector(".md-sidebar--primary");
    if (sidebar && !sidebar.id) {
      sidebar.id = "maia-menu-lateral";
    }

    atualizarBotaoMenu();
  }

  function limparTituloTopoMenuLateral() {
    const navPrimary = document.querySelector(".md-sidebar--primary .md-nav--primary");
    if (!navPrimary) return;

    navPrimary.querySelectorAll(":scope > .md-nav__title, :scope > .md-nav__source").forEach(function (el) {
      el.remove();
    });

    const primeiroItem = navPrimary.querySelector(":scope > .md-nav__list > .md-nav__item:first-child > label.md-nav__link");
    if (primeiroItem && primeiroItem.textContent.trim().toUpperCase() === "MAIA") {
      primeiroItem.remove();
    }
  }

  function copiarConteudoPagina(rotuloEl) {
    const article = document.querySelector(".md-content__inner");
    if (!article || !rotuloEl) return;

    const clone = article.cloneNode(true);
    const barra = clone.querySelector(".maia-page-actions-bar");
    if (barra) barra.remove();

    const textoLimpo = (clone.innerText || "").trim();
    const textoOriginal = rotuloEl.dataset.originalLabel || rotuloEl.textContent;
    rotuloEl.dataset.originalLabel = textoOriginal;

    function feedbackCopiado() {
      rotuloEl.textContent = "Copiado!";
      window.setTimeout(function () {
        rotuloEl.textContent = textoOriginal;
      }, 2000);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(textoLimpo).then(feedbackCopiado).catch(function () {
        copiarViaTextarea(textoLimpo);
        feedbackCopiado();
      });
    } else {
      copiarViaTextarea(textoLimpo);
      feedbackCopiado();
    }
  }

  function copiarViaTextarea(texto) {
    const textarea = document.createElement("textarea");
    textarea.value = texto;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }

  function exportarPdfPaginaAtual() {
    window.print();
  }

  async function exportarPdfManualCompleto(descEl) {
    const textoOriginal = descEl ? descEl.textContent : "";
    if (descEl) {
      descEl.textContent = "Reunindo todos os capítulos, aguarde...";
    }

    try {
      const linksMenu = Array.from(document.querySelectorAll(".md-sidebar--primary .md-nav__link[href]"));
      const urlsUnicas = [];
      const vistos = new Set();

      linksMenu.forEach(function (a) {
        const urlLimpa = a.href.split("#")[0];
        if (urlLimpa && !vistos.has(urlLimpa)) {
          vistos.add(urlLimpa);
          urlsUnicas.push(urlLimpa);
        }
      });

      const paginasHtml = [];
      for (let i = 0; i < urlsUnicas.length; i++) {
        if (descEl) {
          descEl.textContent = "Carregando capítulo " + (i + 1) + " de " + urlsUnicas.length + "...";
        }
        const resp = await fetch(urlsUnicas[i]);
        if (!resp.ok) continue;
        const html = await resp.text();
        const doc = new DOMParser().parseFromString(html, "text/html");
        const conteudo = doc.querySelector(".md-content__inner");
        if (conteudo) {
          const barra = conteudo.querySelector(".maia-page-actions-bar");
          if (barra) barra.remove();
          paginasHtml.push('<section class="capitulo-pdf">' + conteudo.innerHTML + "</section>");
        }
      }

      const janelaPrint = window.open("", "_blank");
      if (!janelaPrint) {
        window.alert("Permita pop-ups no navegador para gerar o PDF completo do manual.");
        return;
      }

      janelaPrint.document.open();
      janelaPrint.document.write(
        "<!DOCTYPE html><html lang=\"pt-BR\"><head><meta charset=\"UTF-8\">" +
          "<title>Manual MAIA - Completo (CGE/MG)</title>" +
          "<style>" +
          "body { font-family: Georgia, serif; color: #18181b; line-height: 1.65; padding: 30px 45px; font-size: 11pt; }" +
          "h1 { font-size: 18pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 8px; margin-top: 0; page-break-after: avoid; }" +
          "h2, h3 { page-break-after: avoid; }" +
          "mark { background: transparent !important; }" +
          "table { border-collapse: collapse; width: 100%; margin: 14px 0; }" +
          "td { border-left: 2px solid #cbd5e1; padding: 4px 14px; }" +
          "blockquote { border-left: 2px solid #cbd5e1; padding-left: 14px; margin: 14px 0; }" +
          "a { color: #dc2626; text-decoration: underline; }" +
          ".capitulo-pdf { page-break-after: always; }" +
          ".capitulo-pdf:last-child { page-break-after: auto; }" +
          "</style></head><body>" +
          paginasHtml.join("") +
          "<script>window.onload = function () { setTimeout(function () { window.print(); }, 400); };</script>" +
          "</body></html>"
      );
      janelaPrint.document.close();
    } catch (e) {
      window.alert("Não foi possível reunir todos os capítulos automaticamente. Tente novamente.");
    } finally {
      if (descEl) {
        descEl.textContent = textoOriginal;
      }
    }
  }

  function inserirBotaoAcoesPagina() {
    const contentInner = document.querySelector(".md-content__inner");
    if (!contentInner || document.querySelector(".maia-page-actions-bar")) return;

    const bar = document.createElement("div");
    bar.className = "maia-page-actions-bar";
    bar.innerHTML =
      '<div class="maia-split-btn">' +
        '<button type="button" class="maia-split-btn__main" id="maia-btn-copy-quick">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
          '<span id="maia-copy-label">Copiar</span>' +
        "</button>" +
        '<button type="button" class="maia-split-btn__toggle" id="maia-btn-dropdown-toggle" aria-label="Mais opções">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>' +
        "</button>" +
      "</div>" +
      '<div class="maia-actions-dropdown" id="maia-actions-dropdown">' +
        '<button type="button" class="maia-dropdown-item" id="maia-opt-copy">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
          '<div class="maia-dropdown-item__text">' +
            '<span class="maia-dropdown-item__title">Copiar página</span>' +
            '<span class="maia-dropdown-item__desc">Copiar todo o texto desta página aberta</span>' +
          "</div>" +
        "</button>" +
        '<div class="maia-dropdown-divider"></div>' +
        '<button type="button" class="maia-dropdown-item" id="maia-opt-pdf-page">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>' +
          '<div class="maia-dropdown-item__text">' +
            '<span class="maia-dropdown-item__title">Exportar PDF da página</span>' +
            '<span class="maia-dropdown-item__desc">Salvar ou imprimir apenas este capítulo</span>' +
          "</div>" +
        "</button>" +
        '<button type="button" class="maia-dropdown-item" id="maia-opt-pdf-full">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>' +
          '<div class="maia-dropdown-item__text">' +
            '<span class="maia-dropdown-item__title">Exportar PDF do manual completo</span>' +
            '<span class="maia-dropdown-item__desc" id="maia-full-pdf-desc">Baixar o Manual MAIA na íntegra</span>' +
          "</div>" +
        "</button>" +
      "</div>";

    contentInner.insertBefore(bar, contentInner.firstChild);

    const dropdown = bar.querySelector("#maia-actions-dropdown");
    const toggleBtn = bar.querySelector("#maia-btn-dropdown-toggle");
    const copyQuickBtn = bar.querySelector("#maia-btn-copy-quick");
    const copyLabel = bar.querySelector("#maia-copy-label");
    const optCopy = bar.querySelector("#maia-opt-copy");
    const optPdfPage = bar.querySelector("#maia-opt-pdf-page");
    const optPdfFull = bar.querySelector("#maia-opt-pdf-full");
    const fullPdfDesc = bar.querySelector("#maia-full-pdf-desc");

    copyQuickBtn.addEventListener("click", function () {
      copiarConteudoPagina(copyLabel);
    });

    toggleBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      dropdown.classList.toggle("is-open");
    });

    optCopy.addEventListener("click", function () {
      copiarConteudoPagina(copyLabel);
      dropdown.classList.remove("is-open");
    });

    optPdfPage.addEventListener("click", function () {
      dropdown.classList.remove("is-open");
      exportarPdfPaginaAtual();
    });

    optPdfFull.addEventListener("click", function () {
      dropdown.classList.remove("is-open");
      exportarPdfManualCompleto(fullPdfDesc);
    });

    document.addEventListener("click", function (e) {
      if (!bar.contains(e.target)) {
        dropdown.classList.remove("is-open");
      }
    });
  }

  function aplicarAjustesMaia() {
    limparTituloTopoMenuLateral();

    const headerInner = document.querySelector(".md-header__inner");
    const searchBox = document.querySelector(".md-search");
    if (headerInner && searchBox && !document.querySelector(".maia-support-box")) {
      const supportDiv = document.createElement("div");
      supportDiv.className = "maia-support-box";
      supportDiv.innerHTML = '<a href="mailto:cemaia@cge.mg.gov.br">cemaia@cge.mg.gov.br</a>';
      headerInner.insertBefore(supportDiv, searchBox);
    }

    const path = window.location.pathname;
    if (path.endsWith("/Manual-MAIA/") || path.endsWith("/Manual-MAIA/index.html")) {
      document.body.classList.add("maia-home-page");
    } else {
      document.body.classList.remove("maia-home-page");
    }

    const headings = document.querySelectorAll(
      ".md-typeset h1, .md-typeset h2, .md-typeset h3, .md-typeset h4, .md-typeset h5, .md-typeset h6, .md-typeset p > strong:first-child"
    );
    headings.forEach(function (el) {
      const text = el.textContent.trim();
      if (/^[A-Za-z][\.\)\-]\s+/.test(text)) {
        el.classList.add("maia-letter-heading");
      }
    });

    const footerMetaInner = document.querySelector(".md-footer-meta__inner");
    if (footerMetaInner) {
      Array.from(footerMetaInner.children).forEach(function (child) {
        if (!child.classList.contains("maia-custom-footer")) {
          child.remove();
        }
      });

      if (!document.querySelector(".maia-custom-footer")) {
        const anoAtual = new Date().getFullYear();
        const footerDiv = document.createElement("div");
        footerDiv.className = "maia-custom-footer";
        footerDiv.textContent = "© " + anoAtual;
        footerMetaInner.appendChild(footerDiv);
      }
    }

    inserirBotaoAcoesPagina();
    inserirBotaoMenuLateral();
    sincronizarDrawerNativo(estaRecolhido());
    ajustarAlturaMenuLateral();
  }

  /* Aplica o estado salvo antes da primeira pintura para evitar "piscar" */
  if (lerEstadoMenu()) {
    document.documentElement.classList.add("maia-sidebar-collapsed");
  }

  window.addEventListener("scroll", ajustarAlturaMenuLateral, { passive: true });
  window.addEventListener("resize", function () {
    sincronizarDrawerNativo(estaRecolhido());
    ajustarAlturaMenuLateral();
  });
  document.addEventListener("DOMContentLoaded", aplicarAjustesMaia);

  if (typeof document$ !== "undefined") {
    document$.subscribe(aplicarAjustesMaia);
  }
})();
