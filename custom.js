// ---------- Menu lateral recolhível ----------
var MAIA_MENU_KEY = "maia-sidebar-collapsed";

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
    /* armazenamento bloqueado: segue sem lembrar a escolha */
  }
}

function atualizarBotaoMenu() {
  const btn = document.querySelector(".maia-sidebar-toggle");
  if (!btn) return;
  const recolhido = document.documentElement.classList.contains("maia-sidebar-collapsed");
  const rotulo = recolhido ? "Expandir menu lateral" : "Recolher menu lateral";
  btn.setAttribute("aria-expanded", String(!recolhido));
  btn.setAttribute("aria-label", rotulo);
  btn.setAttribute("title", rotulo);
}

function alternarMenuLateral() {
  const recolhido = document.documentElement.classList.toggle("maia-sidebar-collapsed");
  salvarEstadoMenu(recolhido);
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
  if (sidebar && !sidebar.id) sidebar.id = "maia-menu-lateral";

  atualizarBotaoMenu();
}

// Aplica o estado salvo o quanto antes, para o menu não "piscar" ao trocar de página
if (lerEstadoMenu()) {
  document.documentElement.classList.add("maia-sidebar-collapsed");
}

function limparTituloTopoMenuLateral() {
  const navPrimary = document.querySelector(".md-sidebar--primary .md-nav--primary");
  if (!navPrimary) return;

  navPrimary.querySelectorAll(":scope > .md-nav__title, :scope > .md-nav__source").forEach(function (el) {
    el.remove();
  });

  const primeiroLink = navPrimary.querySelector(":scope > .md-nav__list > .md-nav__item:first-child > label.md-nav__link");
  if (primeiroLink && primeiroLink.textContent.trim().toUpperCase() === "MAIA") {
    primeiroLink.remove();
  }
}

function ajustarAlturaMenuLateral() {
  const sidebarInner = document.querySelector(".md-sidebar--primary .md-sidebar__inner");
  const scrollwrap = document.querySelector(".md-sidebar--primary .md-sidebar__scrollwrap");
  const header = document.querySelector(".md-header");

  if (!sidebarInner) return;

  if (window.innerWidth < 1220 || document.documentElement.classList.contains("maia-sidebar-collapsed")) {
    sidebarInner.style.top = "";
    sidebarInner.style.height = "";
    sidebarInner.style.maxHeight = "";
    if (scrollwrap) {
      scrollwrap.style.height = "";
      scrollwrap.style.maxHeight = "";
    }
    return;
  }

  const headerBottom = header ? Math.round(header.getBoundingClientRect().bottom) : 56;
  sidebarInner.style.top = headerBottom + "px";
  sidebarInner.style.height = "";
  sidebarInner.style.maxHeight = "calc(100vh - " + headerBottom + "px)";

  if (scrollwrap) {
    scrollwrap.style.height = "100%";
    scrollwrap.style.maxHeight = "calc(100vh - " + headerBottom + "px)";
    scrollwrap.style.overflowY = "auto";
  }
}

  const altura = Math.max(240, limiteInferior - headerBottom);
  sidebarInner.style.top = headerBottom + "px";
  sidebarInner.style.height = altura + "px";

  if (scrollwrap) {
    scrollwrap.style.overflowY = "auto";
    scrollwrap.style.maxHeight = "";
  }
}

  const altura = Math.max(240, limiteInferior - headerBottom);
  sidebarInner.style.top = headerBottom + "px";
  sidebarInner.style.height = altura + "px";

  if (scrollwrap) {
    scrollwrap.style.overflowY = "auto";
    scrollwrap.style.maxHeight = altura + "px";
  }
}

function copiarConteudoPagina(botaoTitulo) {
  const article = document.querySelector(".md-content__inner");
  if (!article) return;

  const clone = article.cloneNode(true);
  const actionsBar = clone.querySelector(".maia-page-actions-bar");
  if (actionsBar) actionsBar.remove();

  const textoLimpo = clone.innerText.trim();

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textoLimpo).then(function () {
      const original = botaoTitulo.textContent;
      botaoTitulo.textContent = "Copiado!";
      setTimeout(function () {
        botaoTitulo.textContent = original;
      }, 2000);
    });
  } else {
    const textarea = document.createElement("textarea");
    textarea.value = textoLimpo;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    const original = botaoTitulo.textContent;
    botaoTitulo.textContent = "Copiado!";
    setTimeout(function () {
      botaoTitulo.textContent = original;
    }, 2000);
  }
}

function exportarPdfPaginaAtual() {
  window.print();
}

async function exportarPdfManualCompleto(descEl) {
  const textoOriginal = descEl.textContent;
  descEl.textContent = "Reunindo todos os capítulos, aguarde...";

  try {
    const linksMenu = Array.from(document.querySelectorAll(".md-sidebar--primary .md-nav__link[href]"));
    const urlsUnicas = [];
    const vistos = new Set();

    linksMenu.forEach(function (a) {
      const urlSemHash = a.href.split("#")[0];
      if (urlSemHash && !vistos.has(urlSemHash)) {
        vistos.add(urlSemHash);
        urlsUnicas.push(urlSemHash);
      }
    });

    const paginasHtml = [];
    for (let i = 0; i < urlsUnicas.length; i++) {
      descEl.textContent = "Carregando capítulo " + (i + 1) + " de " + urlsUnicas.length + "...";
      const resp = await fetch(urlsUnicas[i]);
      const html = await resp.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");
      const conteudo = doc.querySelector(".md-content__inner");
      if (conteudo) {
        const barra = conteudo.querySelector(".maia-page-actions-bar");
        if (barra) barra.remove();
        paginasHtml.push('<section class="capitulo-pdf">' + conteudo.innerHTML + "</section>");
      }
    }

    const janelaPrint = window.open("", "_blank");
    if (!janelaPrint) {
      alert("Permita pop-ups no navegador para gerar o PDF completo do manual.");
      descEl.textContent = textoOriginal;
      return;
    }

    janelaPrint.document.write(
      '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">' +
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
        "<script>window.onload = function() { setTimeout(function() { window.print(); }, 400); };</script>" +
        "</body></html>"
    );
    janelaPrint.document.close();
  } catch (e) {
    alert("Não foi possível reunir todos os capítulos automaticamente. Tente novamente.");
  } finally {
    descEl.textContent = textoOriginal;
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
  // 0. Remove o rótulo "MAIA" extra no topo do menu lateral
  limparTituloTopoMenuLateral();

  // 1. Insere o e-mail clicável na barra superior
  const headerInner = document.querySelector(".md-header__inner");
  const searchBox = document.querySelector(".md-search");

  if (headerInner && searchBox && !document.querySelector(".maia-support-box")) {
    const supportDiv = document.createElement("div");
    supportDiv.className = "maia-support-box";
    supportDiv.innerHTML = '<a href="mailto:cemaia@cge.mg.gov.br">cemaia@cge.mg.gov.br</a>';
    headerInner.insertBefore(supportDiv, searchBox);
  }

  // 2. Identifica a página inicial para o ícone de casinha no título
  const path = window.location.pathname;
  if (path.endsWith("/Manual-MAIA/") || path.endsWith("/Manual-MAIA/index.html")) {
    document.body.classList.add("maia-home-page");
  } else {
    document.body.classList.remove("maia-home-page");
  }

  // 3. Aplica cor #0877a2 nos títulos e itens enumerados com letras (A., b., c), etc.)
  const headings = document.querySelectorAll(
    ".md-typeset h1, .md-typeset h2, .md-typeset h3, .md-typeset h4, .md-typeset h5, .md-typeset h6, .md-typeset p > strong:first-child"
  );

  headings.forEach(function (el) {
    const text = el.textContent.trim();
    if (/^[A-Za-z][\.\)\-]\s+/.test(text)) {
      el.classList.add("maia-letter-heading");
    }
  });

  // 4. Monta o rodapé branco com linha vermelha e apenas o ano atual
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

  // 5. Insere o botão de Copiar e Exportar PDF no topo da página
  inserirBotaoAcoesPagina();

  // 6. Botão para recolher/expandir o menu lateral
  inserirBotaoMenuLateral();

  // 7. Ajusta a altura do menu lateral até o rodapé
  ajustarAlturaMenuLateral();
}

window.addEventListener("scroll", ajustarAlturaMenuLateral, { passive: true });
window.addEventListener("resize", ajustarAlturaMenuLateral);
document.addEventListener("DOMContentLoaded", aplicarAjustesMaia);
if (typeof document$ !== "undefined") {
  document$.subscribe(aplicarAjustesMaia);
}
