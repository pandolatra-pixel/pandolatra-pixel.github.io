
const CONFIG = {
  user: "pandolatra-pixel",

  ignorar: [
    "pandolatra-pixel",
    "pandolatra-pixel.github.io"
  ],

  fixados: [
    "Projeto2",
    "PixelAdventure"
  ],

  links: [
    { nome: "GITHUB ↗", url: "https://github.com/pandolatra-pixel" },
    { nome: "ITCH.IO ↗", url: "https://pandrix.itch.io" }
  ],

  jogos: [
    {
      nome: "NeonPop",
      desc: "Jogo desenvolvido com Construct 3.",
      url: "https://pandrix.itch.io/neonpop",
      tag: "CONSTRUCT 3"
    }
  ],

  descricoes: {
    Projeto2: "Projeto de desenvolvimento de games em C#.",
    PixelAdventure: "Jogo de plataforma 2D com Unity 6."
  }
};

const $ = selector => document.querySelector(selector);

const criarElemento = (tag, attrs = {}, html = "") => {
  const element = document.createElement(tag);

  Object.assign(element, attrs);
  element.innerHTML = html;

  return element;
};

const escapar = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);

async function carregarProjetos() {
  const lista = $("#proj-list");
  const status = $("#proj-status");

  try {
    const response = await fetch(
      `https://api.github.com/users/${CONFIG.user}/repos?per_page=100&sort=updated`
    );

    if (!response.ok) {
      throw new Error(`GitHub API: ${response.status}`);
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
      status.textContent = "Nenhum projeto público encontrado.";
      return;
    }

    status.textContent = "LIVE DATA // GITHUB REPOSITORIES";

    filtrados.forEach(repo => {
      const descricao =
        CONFIG.descricoes[repo.name] ||
        repo.description ||
        "Projeto sem descrição.";

      const card = criarElemento(
        "a",
        {
          className: "card",
          href: repo.html_url,
          target: "_blank",
          rel: "noopener noreferrer"
        },
        `
          <h3>${escapar(repo.name)}</h3>
          <p>${escapar(descricao)}</p>
          <div class="meta">
            <span>${escapar(repo.language || "SOURCE")}</span>
            <span>★ ${repo.stargazers_count}</span>
          </div>
        `
      );

      lista.append(card);
    });

  } catch (error) {
    console.error(error);

    status.textContent = "GitHub indisponível. Consulte os repositórios diretamente.";

    lista.append(
      criarElemento(
        "a",
        {
          className: "btn",
          href: `https://github.com/${CONFIG.user}?tab=repositories`,
          target: "_blank",
          rel: "noopener noreferrer"
        },
        "OPEN GITHUB ↗"
      )
    );
  }
}

function carregarJogos() {
  const lista = $("#jogos-list");

  CONFIG.jogos.forEach(jogo => {
    lista.append(
      criarElemento(
        "a",
        {
          className: "card",
          href: jogo.url,
          target: "_blank",
          rel: "noopener noreferrer"
        },
        `
          <h3>${escapar(jogo.nome)}</h3>
          <p>${escapar(jogo.desc)}</p>
          <div class="meta">
            <span>${escapar(jogo.tag)}</span>
            <span>PLAY ↗</span>
          </div>
        `
      )
    );
  });
}

function carregarContatos() {
  const container = $("#links");

  CONFIG.links.forEach((link, index) => {
    container.append(
      criarElemento(
        "a",
        {
          className: `btn ${index === 0 ? "primary" : ""}`,
          href: link.url,
          target: link.url.startsWith("http") ? "_blank" : "",
          rel: "noopener noreferrer"
        },
        escapar(link.nome)
      )
    );
  });
}

function configurarMenu() {
  const toggle = $("#menu-toggle");
  const nav = $("#navigation");

  toggle.addEventListener("click", () => {
    const aberto = nav.classList.toggle("open");

    toggle.setAttribute("aria-expanded", String(aberto));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

$("#ano").textContent = new Date().getFullYear();

carregarJogos();
carregarContatos();
configurarMenu();
carregarProjetos();
