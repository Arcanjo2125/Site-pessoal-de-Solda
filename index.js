"use strict";

/* =========================================================
   CONFIGURAÇÃO
   Troque pelo e-mail que vai receber os pedidos de orçamento.
   Enquanto ficar "SEU_EMAIL_REAL@gmail.com", o formulário
   abre o WhatsApp com o pedido já preenchido.
   ========================================================= */
const EMAIL_ORCAMENTO = "SEU_EMAIL_REAL@gmail.com";
const WHATSAPP = "5521979700942";

(function () {
  /* ---------- Segurança: impede o site de ser exibido dentro de iframe de outro site (clickjacking) ---------- */
  if (window.top !== window.self) {
    document.documentElement.classList.add("emquadro");
    try {
      window.top.location = window.self.location.href;
    } catch (e) {
      /* navegador bloqueou o redirecionamento; o conteúdo continua escondido */
    }
    return;
  }

  /* ---------- Ano automático no rodapé ---------- */
  const ano = document.getElementById("ano");
  if (ano) ano.textContent = String(new Date().getFullYear());

  /* ---------- Cabeçalho muda ao rolar + botão voltar ao topo ---------- */
  const topo = document.getElementById("topo");
  const voltarTopo = document.getElementById("voltarTopo");

  function aoRolar() {
    const y = window.scrollY;
    topo.classList.toggle("rolou", y > 20);
    voltarTopo.classList.toggle("mostrar", y > 400);
  }
  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  voltarTopo.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- Menu do celular ---------- */
  const menu = document.getElementById("menu");
  const menuToggle = document.getElementById("menuToggle");

  function fecharMenu() {
    menu.classList.remove("aberto");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
  }

  menuToggle.addEventListener("click", function () {
    const abrir = !menu.classList.contains("aberto");
    menu.classList.toggle("aberto", abrir);
    menuToggle.setAttribute("aria-expanded", String(abrir));
    menuToggle.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
  });
  menu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", fecharMenu);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") fecharMenu();
  });
  document.addEventListener("click", function (e) {
    if (!menu.contains(e.target) && !menuToggle.contains(e.target)) fecharMenu();
  });

  /* ---------- Animação de entrada das seções ---------- */
  const alvos = document.querySelectorAll(".dif, .card, .secao-titulo, .galeria, .sobre-texto, .form-caixa, .contato");
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (ent) {
          if (ent.isIntersecting) {
            ent.target.classList.add("visivel");
            obs.unobserve(ent.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    alvos.forEach(function (el) {
      el.classList.add("revelar");
      obs.observe(el);
    });
  }

  /* =========================================================
     FORMULÁRIO DE ORÇAMENTO
     - validação de cada campo
     - limpeza do texto (remove caracteres de controle e tags HTML)
     - anti-spam: campo armadilha + tempo mínimo de preenchimento
     - limite de envios (evita envio repetido / abuso)
     ========================================================= */
  const form = document.getElementById("orcamentoForm");
  if (!form) return;

  const campos = {
    nome: document.getElementById("nome"),
    email: document.getElementById("email"),
    tel: document.getElementById("tel"),
    mensagem: document.getElementById("mensagem"),
  };
  const armadilha = document.getElementById("website");
  const btnEnviar = document.getElementById("btnEnviar");
  const aviso = document.getElementById("formAviso");
  const contador = document.getElementById("contador");
  const modal = document.getElementById("modalSucesso");
  const btnOk = document.getElementById("btnOk");

  const abertoEm = Date.now();
  const ESPERA_ENTRE_ENVIOS = 60 * 1000; // 1 minuto
  let ultimoEnvio = 0;

  // Remove caracteres de controle, sinais < > e espaços repetidos
  function limpar(texto, manterQuebras) {
    let t = String(texto || "").normalize("NFC");
    t = t.replace(manterQuebras ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, "");
    t = t.replace(/[<>]/g, "");
    t = manterQuebras ? t.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n") : t.replace(/\s+/g, " ");
    return t.trim();
  }

  // Máscara de telefone: (21) 99999-9999
  campos.tel.addEventListener("input", function () {
    const d = campos.tel.value.replace(/\D/g, "").slice(0, 11);
    let v = d;
    if (d.length > 2) v = "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length > 7) v = "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4);
    campos.tel.value = v;
  });

  campos.mensagem.addEventListener("input", function () {
    contador.textContent = campos.mensagem.value.length + " / " + campos.mensagem.maxLength;
  });

  const regras = {
    nome: function (v) {
      if (v.length < 2) return "Informe seu nome.";
      if (!/^[A-Za-zÀ-ÖØ-öø-ÿ' .-]+$/.test(v)) return "Use apenas letras no nome.";
      return "";
    },
    email: function (v) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Informe um e-mail válido.";
      return "";
    },
    tel: function (v) {
      const d = v.replace(/\D/g, "");
      if (d.length < 10 || d.length > 11) return "Informe um celular com DDD.";
      return "";
    },
    mensagem: function (v) {
      if (v.length < 10) return "Descreva o projeto com pelo menos 10 caracteres.";
      return "";
    },
  };

  function validar(chave) {
    const el = campos[chave];
    const valor = limpar(el.value, chave === "mensagem");
    const msg = regras[chave](valor);
    const erro = document.getElementById("erro-" + chave);
    erro.textContent = msg; // textContent: nunca interpreta HTML
    el.classList.toggle("invalido", Boolean(msg));
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    return { ok: !msg, valor: valor };
  }

  Object.keys(campos).forEach(function (chave) {
    campos[chave].addEventListener("blur", function () {
      validar(chave);
    });
  });

  function mostrarAviso(texto, falha) {
    aviso.textContent = texto;
    aviso.classList.toggle("falha", Boolean(falha));
  }

  function abrirModal() {
    modal.hidden = false;
    btnOk.focus();
  }
  function fecharModal() {
    modal.hidden = true;
    form.reset();
    contador.textContent = "0 / " + campos.mensagem.maxLength;
    btnEnviar.focus();
  }
  btnOk.addEventListener("click", fecharModal);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) fecharModal();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) fecharModal();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    mostrarAviso("", false);

    // Anti-spam: robô preencheu o campo escondido ou enviou rápido demais
    if (armadilha.value !== "" || Date.now() - abertoEm < 3000) {
      mostrarAviso("Não foi possível enviar. Tente novamente em instantes.", true);
      return;
    }

    // Limite de envios
    const agora = Date.now();
    if (agora - ultimoEnvio < ESPERA_ENTRE_ENVIOS) {
      const s = Math.ceil((ESPERA_ENTRE_ENVIOS - (agora - ultimoEnvio)) / 1000);
      mostrarAviso("Aguarde " + s + " segundos para enviar outro pedido.", true);
      return;
    }

    const r = {};
    let tudoOk = true;
    let primeiroErro = null;
    Object.keys(campos).forEach(function (chave) {
      const res = validar(chave);
      r[chave] = res.valor;
      if (!res.ok) {
        tudoOk = false;
        if (!primeiroErro) primeiroErro = campos[chave];
      }
    });
    if (!tudoOk) {
      primeiroErro.focus();
      mostrarAviso("Confira os campos destacados.", true);
      return;
    }

    ultimoEnvio = agora;

    // Sem e-mail configurado: envia pelo WhatsApp
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(EMAIL_ORCAMENTO) || EMAIL_ORCAMENTO.indexOf("SEU_EMAIL") === 0) {
      const texto =
        "Olá! Gostaria de um orçamento.\n\n" +
        "Nome: " + r.nome + "\n" +
        "E-mail: " + r.email + "\n" +
        "Celular: " + r.tel + "\n\n" +
        "Projeto: " + r.mensagem;
      window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto), "_blank", "noopener,noreferrer");
      abrirModal();
      return;
    }

    // Com e-mail configurado: envia pelo FormSubmit
    const dados = new FormData();
    dados.append("nome", r.nome);
    dados.append("email", r.email);
    dados.append("telefone", r.tel);
    dados.append("mensagem", r.mensagem);
    dados.append("_subject", "Novo pedido de orçamento pelo site");
    dados.append("_template", "table");
    dados.append("_honey", "");

    btnEnviar.disabled = true;
    btnEnviar.textContent = "Enviando...";

    const controle = new AbortController();
    const tempo = setTimeout(function () {
      controle.abort();
    }, 15000);

    fetch("https://formsubmit.co/ajax/" + encodeURIComponent(EMAIL_ORCAMENTO), {
      method: "POST",
      body: dados,
      headers: { Accept: "application/json" },
      credentials: "omit",
      referrerPolicy: "strict-origin-when-cross-origin",
      signal: controle.signal,
    })
      .then(function (resp) {
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return resp.json();
      })
      .then(function (data) {
        if (data && (data.success === true || data.success === "true")) {
          abrirModal();
        } else {
          throw new Error("falha");
        }
      })
      .catch(function () {
        ultimoEnvio = 0;
        mostrarAviso("Erro ao enviar. Tente novamente ou chame no WhatsApp.", true);
      })
      .finally(function () {
        clearTimeout(tempo);
        btnEnviar.disabled = false;
        btnEnviar.textContent = "Enviar pedido";
      });
  });
})();
