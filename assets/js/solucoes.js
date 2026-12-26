/* =========================================================
   NEX Tecnologias — interações das páginas do CRM e da Gestão Escolar
   (cabeçalho, menu, reveal e formulário ficam em main.js)
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Barra de progresso da leitura ---------- */
  const barra = $("#av-progress");
  if (barra) {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - innerHeight;
      barra.style.transform = `scaleX(${total > 0 ? scrollY / total : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Abas de perfis ---------- */
  $$(".av-tabs").forEach((grupo) => {
    const abas = $$('[role="tab"]', grupo);
    const ativar = (aba) => {
      abas.forEach((a) => {
        const on = a === aba;
        a.classList.toggle("is-active", on);
        a.setAttribute("aria-selected", String(on));
        a.tabIndex = on ? 0 : -1;
        const painel = $("#" + a.getAttribute("aria-controls"));
        painel.hidden = !on;
        painel.classList.toggle("is-active", on);
      });
      aba.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    };
    abas.forEach((a, i) => {
      a.addEventListener("click", () => ativar(a));
      a.addEventListener("keydown", (ev) => {
        const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
        if (!passo) return;
        ev.preventDefault();
        const prox = abas[(i + passo + abas.length) % abas.length];
        prox.focus();
        ativar(prox);
      });
    });
  });

  /* ---------- Hero: a tela acompanha o mouse ---------- */
  const sx = $("#sx");
  if (sx && matchMedia("(hover: hover) and (min-width: 1081px)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    sx.addEventListener("pointermove", (e) => {
      const r = sx.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      sx.style.setProperty("--ry", `${-6 + x * 10}deg`);
      sx.style.setProperty("--rx", `${3 - y * 8}deg`);
    });
    sx.addEventListener("pointerleave", () => {
      sx.style.removeProperty("--ry");
      sx.style.removeProperty("--rx");
    });
  }
});
