let brasaoUrlCache = null;

function obterBrasaoEstado(callback) {
  if (brasaoUrlCache) {
    callback(brasaoUrlCache);
    return;
  }

  const imgNaPagina = document.querySelector(".md-typeset img");
  const path = window.location.pathname;
  if (imgNaPagina && (path.endsWith("/Manual-MAIA/") || path.endsWith("/Manual-MAIA/index.html"))) {
    brasaoUrlCache = imgNaPagina.src;
    callback(brasaoUrlCache);
    return;
  }

  fetch("/Manual-MAIA/")
    .then(function (res) { return res.text(); })
    .then(function (html) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");
      const img = doc.querySelector(".md-typeset img");
      if (img) {
        brasaoUrlCache = new URL(img.getAttribute("src"), window.location.origin + "/Manual-MAIA/").href;
        callback(brasaoUrlCache);
      }
    })
    .catch(function () {});
}

function ajustarAlturaMenuLateral() {
  const sidebarInner = document.querySelector(".md-sidebar--primary .md-sidebar__inner");
  const header = document.querySelector(".md-header");
  const footerMeta = document.querySelector(".md-footer-meta");

  if (!sidebarInner) return;

  if (window.innerWidth < 1220) {
    sidebarInner.style.top = "";
    sidebarInner.style.bottom = "";
    return;
  }

  const headerHeight = header ? header.getBoundingClientRect().height : 48;
  sidebarInner.style.top = headerHeight + "px";

  if (footerMeta) {
    const footerTop = footerMeta.getBoundingClientRect().top;
    if (footerTop < window.innerHeight) {
      sidebarInner.style.bottom = Math.max(0, window.innerHeight - footerTop) + "px";
      return;
    }
  }

  sidebarInner.style.bottom = "0px";
}

function aplicarAjustesMaia() {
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

  // 4. Monta o rodapé com o Brasão de Minas Gerais e o ano atual
  const footerMetaInner = document.querySelector(".md-footer-meta__inner");
  if (footerMetaInner && !document.querySelector(".maia-custom-footer")) {
    const anoAtual = new Date().getFullYear();
    const footerDiv = document.createElement("div");
    footerDiv.className = "maia-custom-footer";
    footerDiv.innerHTML =
      '<img id="maia-footer-logo" alt="Estado de Minas Gerais" style="visibility:hidden;" />' +
      '<span class="maia-custom-footer-year">© ' + anoAtual + '</span>';
    footerMetaInner.appendChild(footerDiv);

    obterBrasaoEstado(function (url) {
      const logoImg = document.getElementById("maia-footer-logo");
      if (logoImg && url) {
        logoImg.src = url;
        logoImg.style.visibility = "visible";
      }
    });
  }

  ajustarAlturaMenuLateral();
}

window.addEventListener("scroll", ajustarAlturaMenuLateral, { passive: true });
window.addEventListener("resize", ajustarAlturaMenuLateral);
document.addEventListener("DOMContentLoaded", aplicarAjustesMaia);
if (typeof document$ !== "undefined") {
  document$.subscribe(aplicarAjustesMaia);
}
