/* ===== Configuração (edite aqui) ===== */
const CONFIG = {
  user: "pandolatra-pixel",
  ignorar: ["pandolatra-pixel", "pandolatra-pixel.github.io"], // repos fora da lista
  fixados: ["Projeto2", "PixelAdventure"],                      // aparecem primeiro
  links: [
    { nome: "GitHub", url: "https://github.com/pandolatra-pixel" }
    // { nome: "LinkedIn", url: "https://linkedin.com/in/SEU-PERFIL" },
    // { nome: "E-mail",   url: "mailto:seu@email.com" },
    // { nome: "itch.io",   url: "https://SEU-USUARIO.itch.io" },
  ],
  // Descrições manuais por repositório (sobrepõem a do GitHub)
  descricoes: {
    "Projeto2": "Curso de Games Unidade Carrão: segundo jogo, feito em C#.",
    "PixelAdventure": "Jogo de plataforma 2D com Unity."
  }
};

/* ===== Utilitários ===== */
const $ = (s) => document.querySelector(s);
const el = (tag, attrs = {}, html = "") => {
  const e = Object.assign(document.createElement(tag), attrs);
  e.innerHTML = html;
  return e;
};
const esc = (t = "") => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ===== Projetos via GitHub API ===== */
async function carregarProjetos() {
  const lista = $("#proj-list"), status = $("#proj-status");
  try {
    const r = await fetch(`https://api.github.com/users/${CONFIG.user}/repos?per_page=100&sort=updated`);
    if (!r.ok) throw new Error(r.status);
    const repos = (await r.json())
      .filter((p) => !p.fork && !CONFIG.ignorar.includes(p.name))
      .sort((a, b) => {
        const fa = CONFIG.fixados.indexOf(a.name), fb = CONFIG.fixados.indexOf(b.name);
        return (fa < 0 ? 99 : fa) - (fb < 0 ? 99 : fb);
      });
    if (!repos.length) { status.textContent = "Nenhum projeto público ainda."; return; }
    status.textContent = "Direto do meu GitHub.";
    repos.forEach((p) => {
      const desc = CONFIG.descricoes[p.name] || p.description || "Sem descrição ainda.";
      lista.append(el("a", { className: "card", href: p.html_url, target: "_blank", rel: "noopener" },
        `<h3>${esc(p.name)}</h3><p>${esc(desc)}</p>
         <div class="meta"><span>${esc(p.language || "—")}</span><span>★ ${p.stargazers_count}</span></div>`));
    });
  } catch {
    status.innerHTML = `Não foi possível carregar agora. Veja em <a href="https://github.com/${CONFIG.user}?tab=repositories">github.com/${CONFIG.user}</a>.`;
  }
}

/* ===== Contato ===== */
CONFIG.links.forEach((l, i) =>
  $("#links").append(el("a", { className: "btn" + (i ? "" : " primary"), href: l.url, target: l.url.startsWith("http") ? "_blank" : "", rel: "noopener" }, esc(l.nome))));

$("#ano").textContent = new Date().getFullYear();
carregarProjetos();
