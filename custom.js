function aplicarAjustesMaia() {
  // 1. Adiciona o e-mail de suporte na barra superior antes da busca
  const headerInner = document.querySelector(".md-header__inner");
  const searchBox = document.querySelector(".md-search");

  if (headerInner && searchBox && !document.querySelector(".maia-support-box")) {
    const supportDiv = document.createElement("div");
    supportDiv.className = "maia-support-box";
    supportDiv.innerHTML =
      '<span>Suporte e informações:</span> <a href="mailto:cemaia@cge.mg.gov.br">cemaia@cge.mg.gov.br</a>';
    headerInner.insertBefore(supportDiv, searchBox);
  }

  // 2. Identifica a página inicial para aplicar o ícone de casinha no H1
  const path = window.location.pathname;
  if (path.endsWith("/Manual-MAIA/") || path.endsWith("/Manual-MAIA/index.html")) {
    document.body.classList.add("maia-home-page");
  } else {
    document.body.classList.remove("maia-home-page");
  }

  // 3. Aplica a cor #0877a2 nos títulos e subtítulos enumerados com letras (A., b., c), etc.)
  const headings = document.querySelectorAll(
    ".md-typeset h1, .md-typeset h2, .md-typeset h3, .md-typeset h4, .md-typeset h5, .md-typeset h6"
  );

  headings.forEach(function (heading) {
    const text = heading.textContent.trim();
    // Detecta padrões como "A. ", "a) ", "B - ", "b. " no início do título
    if (/^[A-Za-z][\.\)\-]\s+/.test(text)) {
      heading.classList.add("maia-letter-heading");
    }
  });
}

// Executa ao carregar e a cada troca de página instantânea do MkDocs
document.addEventListener("DOMContentLoaded", aplicarAjustesMaia);
if (typeof document$ !== "undefined") {
  document$.subscribe(aplicarAjustesMaia);
}
