
"use strict";

const CONFIG = {
  user: "pandolatra-pixel",

  ignorar: [
    "pandolatra-pixel",
    "pandolatra-pixel.github.io"
  ],

  fixados: [
    "OpenConstructStudio",
    "Projeto2"
  ],

  links: [
    {
      nome: "GITHUB ↗",
      url: "https://github.com/pandolatra-pixel"
    },
    {
      nome: "ITCH.IO ↗",
      url: "https://pandrix.itch.io"
    }
  ],

  jogos: [
    {
      nome: "NeonPop",
      desc: "Experiência interativa desenvolvida com Construct 3.",
      url: "https://pandrix.itch.io/neonpop",
      tag: "CONSTRUCT 3"
    }
  ],

  descricoes: {
    OpenConstructStudio:
      "Editor de desenvolvimento de jogos com arquitetura C# e automação.",
    Projeto2:
      "Projeto acadêmico de desenvolvimento de games com Unity 6."
  }
};

const $ = selector => document.querySelector(selector);

function criarElemento(tag, className, html = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.innerHTML = html;
  return element;
}

function escapar(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

async function carregarProjetos() {
  const lista = $("#proj-list");
  const status = $("#proj-status");

  if (!lista || !status) return;

  status.textContent = "CONNECTING TO GITHUB NETWORK...";

  try {
    const response = await fetch(
      `https://api.github.com/users/${CONFIG.user}/repos?per_page=100&sort=updated`
    );

    if (!response.ok) {
      throw new Error(`GitHub API HTTP ${response.status}`);
    }

    const repositorios = await response.json();

    const filtrados = repositorios
      .filter(repo =>
        !repo.fork &&
        !CONFIG.ignorar.includes(repo.name)
      )
      .sort((a, b) => {
        const indexA = CONFIG.fixados.indexOf(a.name);
        const indexB = CONFIG.fixados.indexOf(b.name);

        return (indexA < 0 ? 999 : indexA) -
          (indexB < 0 ? 999 : indexB);
      });

    lista.replaceChildren();

    if (!filtrados.length) {
      status.textContent = "NO PUBLIC REPOSITORIES FOUND.";
      return;
    }

    status.textContent =
      `LIVE DATA // ${filtrados.length} PUBLIC REPOSITORIES`;

    filtrados.forEach(repo => {
      const descricao =
        CONFIG.descricoes[repo.name] ||
        repo.description ||
        "Repository without description.";

      const card = criarElemento(
        "a",
        "card",
        `
          <div class="panel-index">GITHUB / REPOSITORY</div>
          <h3>${escapar(repo.name)}</h3>
          <p>${escapar(descricao)}</p>
          <div class="meta">
            <span>${escapar(repo.language || "SOURCE")}</span>
            <span>★ ${Number(repo.stargazers_count) || 0}</span>
          </div>
        `
      );

      card.href = repo.html_url;
      card.target = "_blank";
      card.rel = "noopener noreferrer";

      lista.append(card);
    });

  } catch (error) {
    console.error("GitHub:", error);

    status.textContent = "GITHUB API UNAVAILABLE.";

    const fallback = criarElemento(
      "a",
      "btn primary",
      "ACCESS GITHUB ↗"
    );

    fallback.href =
      `https://github.com/${CONFIG.user}?tab=repositories`;

    fallback.target = "_blank";
    fallback.rel = "noopener noreferrer";

    lista.append(fallback);
  }
}

function carregarJogos() {
  const lista = $("#jogos-list");

  if (!lista) return;

  CONFIG.jogos.forEach(jogo => {
    const card = criarElemento(
      "a",
      "card",
      `
        <div class="panel-index">PLAYABLE EXPERIENCE</div>
        <h3>${escapar(jogo.nome)}</h3>
        <p>${escapar(jogo.desc)}</p>
        <div class="meta">
          <span>${escapar(jogo.tag)}</span>
          <span>PLAY ↗</span>
        </div>
      `
    );

    card.href = jogo.url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";

    lista.append(card);
  });
}

function carregarContatos() {
  const container = $("#links");

  if (!container) return;

  CONFIG.links.forEach((link, index) => {
    const button = criarElemento(
      "a",
      `btn ${index === 0 ? "primary" : ""}`,
      escapar(link.nome)
    );

    button.href = link.url;
    button.target = "_blank";
    button.rel = "noopener noreferrer";

    container.append(button);
  });
}

function configurarMenu() {
  const toggle = $("#menu-toggle");
  const nav = $("#navigation");

  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const aberto = nav.classList.toggle("open");

    toggle.setAttribute("aria-expanded", String(aberto));
    toggle.setAttribute(
      "aria-label",
      aberto ? "Fechar menu" : "Abrir menu"
    );
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
    });
  });
}

function iniciarPortfolio() {
  const ano = $("#ano");

  if (ano) {
    ano.textContent = new Date().getFullYear();
  }

  carregarJogos();
  carregarContatos();
  configurarMenu();
  carregarProjetos();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarPortfolio);
} else {
  iniciarPortfolio();
}
