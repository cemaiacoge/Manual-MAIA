/* Manual MAIA (CGE/MG) - Ajustes leves sem recuo customizado */
(function () {
  "use strict";

  function limparEstadoRecuoAntigo() {
    document.documentElement.classList.remove("maia-sidebar-collapsed");
    try {
      localStorage.removeItem("maia-sidebar-collapsed");
    } catch (e) {
      /* ignora se bloqueado */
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

    const mostrarOk = function () {
      rotuloEl.textContent = "Copiado!";
      window.setTimeout(function () {
        rotuloEl.textContent = textoOriginal;
      }, 2000);
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(textoLimpo).then(mostrarOk).catch(mostrarOk);
    } else {
      mostrarOk();
    }
  }

  function exportarPdfPaginaAtual() {
    window.print();
  }

  async function exportarPdfManualCompleto(descEl) {
    const textoOriginal = descEl ? descEl.textContent : "";
    if (descEl) descEl.textContent = "Reunindo todos os capítulos...";

    try {
      const links = Array.from(document.querySelectorAll(".md-sidebar--primary .md-nav__link[href]"));
      const urls = [];
      const vistos = new Set();

      links.forEach(function (a) {
        const limpo = a.href.split("#")[0];
        if (limpo && !vistos.has(limpo)) {
          vistos.add(limpo);
          urls.push(limpo);
        }
      });

      const secoes = [];
      for (let i = 0; i < urls.length; i++) {
        if (descEl) descEl.textContent = "Carregando " + (i + 1) + " de " + urls.length + "...";
        const resp = await fetch(urls[i]);
        if (!resp.ok) continue;
        const html = await resp.text();
        const doc = new DOMParser().parseFromString(html, "text/html");
        const conteudo = doc.querySelector(".md-content__inner");
        if (conteudo) {
          const barra = conteudo.querySelector(".maia-page-actions-bar");
          if (barra) barra.remove();
          secoes.push('<section style="page-break-after:always">' + conteudo.innerHTML + "</section>");
        }
      }

      const janela = window.open("", "_blank");
      if (!janela) {
        window.alert("Permita pop-ups para gerar o PDF completo.");
        return;
      }

      janela.document.write(
        "<!DOCTYPE html><html lang=\"pt-BR\"><head><meta charset=\"UTF-8\"><title>Manual MAIA</title></head><body>" +
          secoes.join("") +
          "<script>window.onload=function(){setTimeout(function(){window.print();},300);};</script></body></html>"
      );
      janela.document.close();
    } catch (e) {
      window.alert("Não foi possível gerar o PDF completo.");
    } finally {
      if (descEl) descEl.textContent = textoOriginal;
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
          '<div class="maia-dropdown-item__text">' +
            '<span class="maia-dropdown-item__title">Copiar página</span>' +
            '<span class="maia-dropdown-item__desc">Copiar todo o texto desta página</span>' +
          "</div>" +
        "</button>" +
        '<div class="maia-dropdown-divider"></div>' +
        '<button type="button" class="maia-dropdown-item" id="maia-opt-pdf-page">' +
          '<div class="maia-dropdown-item__text">' +
            '<span class="maia-dropdown-item__title">Exportar PDF da página</span>' +
            '<span class="maia-dropdown-item__desc">Imprimir ou salvar este capítulo</span>' +
          "</div>" +
        "</button>" +
        '<button type="button" class="maia-dropdown-item" id="maia-opt-pdf-full">' +
          '<div class="maia-dropdown-item__text">' +
            '<span class="maia-dropdown-item__title">Exportar PDF do manual completo</span>' +
            '<span class="maia-dropdown-item__desc" id="maia-full-pdf-desc">Baixar o manual na íntegra</span>' +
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
      if (!bar.contains(e.target)) dropdown.classList.remove("is-open");
    });
  }

  function aplicarAjustesMaia() {
    limparEstadoRecuoAntigo();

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

    const headerInner = document.querySelector(".md-header__inner");
    const searchBox = document.querySelector(".md-search");
    if (headerInner && searchBox && !document.querySelector(".maia-support-box")) {
      const box = document.createElement("div");
      box.className = "maia-support-box";
      box.innerHTML = '<a href="mailto:cemaia@cge.mg.gov.br">cemaia@cge.mg.gov.br</a>';
      headerInner.insertBefore(box, searchBox);
    }

    const footerMetaInner = document.querySelector(".md-footer-meta__inner");
    if (footerMetaInner && !document.querySelector(".maia-custom-footer")) {
      const footer = document.createElement("div");
      footer.className = "maia-custom-footer";
      footer.textContent = "© " + new Date().getFullYear();
      footerMetaInner.appendChild(footer);
    }

    inserirBotaoAcoesPagina();
  }

  document.addEventListener("DOMContentLoaded", aplicarAjustesMaia);
  if (typeof document$ !== "undefined") {
    document$.subscribe(aplicarAjustesMaia);
  }
})();
