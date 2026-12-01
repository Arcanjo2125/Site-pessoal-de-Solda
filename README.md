# Lucas Estruturas Metálicas e Soldagem — Site Institucional

Site institucional para divulgação de serviços de soldagem e fabricação de estruturas metálicas. Funciona como uma vitrine digital: apresenta os serviços, mostra trabalhos realizados e facilita o pedido de orçamento pelo WhatsApp ou por formulário.

🔗 **Site no ar:** https://go-ingrid.github.io/site-institucional-lucas-solda/

---

## Funcionalidades

- Página inicial com chamada principal e botão de orçamento pelo WhatsApp
- Faixa de diferenciais (segurança, pontualidade, sob medida, acabamento)
- Seção de serviços em cartões:
  - Estruturas metálicas
  - Manutenção e reparos
  - Portões, grades e corrimãos
  - Projetos sob medida
- Seção "Quem Somos" com galeria de fotos
- Formulário de orçamento com validação dos campos
- Área de contato (WhatsApp, Instagram e TikTok)
- Botão flutuante do WhatsApp e botão "voltar ao topo"
- Menu fixo no topo, com menu "hambúrguer" no celular

## Layout responsivo

O site foi construído no formato *mobile first* (primeiro para celular) e se adapta a qualquer tela:

| Tela | Largura | Comportamento |
|---|---|---|
| Celular | até 559px | Uma coluna, menu hambúrguer, botões largos |
| Celular grande / tablet | 560px a 899px | Serviços e diferenciais em 2 colunas |
| Tablet / notebook | 900px a 1099px | Menu completo no topo, formulário e contato lado a lado |
| Computador | a partir de 1100px | Serviços em 4 colunas |

Também respeita a preferência de "reduzir movimento" do sistema e pode ser navegado pelo teclado.

## Segurança

Como o site é estático e hospedado no GitHub Pages, as proteções foram aplicadas direto no código:

- **Content-Security-Policy:** só permite carregar arquivos do próprio site e as fontes do Google. Bloqueia scripts injetados, iframes e plugins, e limita para onde o formulário pode enviar dados.
- **Referrer-Policy:** não repassa o endereço completo da página para outros sites.
- **Links externos com `rel="noopener noreferrer"`:** a página aberta não consegue controlar o site de origem.
- **Proteção contra clickjacking:** o site não é exibido se for aberto dentro de um iframe de outro site.
- **Sem scripts de terceiros:** os ícones são SVG locais (o Font Awesome foi removido).
- **Formulário:**
  - validação de nome, e-mail, celular e mensagem
  - limpeza do texto digitado (remove caracteres de controle e `< >`)
  - mensagens de erro exibidas com `textContent`, nunca como HTML
  - anti-spam com campo escondido (armadilha para robôs) e tempo mínimo de preenchimento
  - limite de um envio por minuto
  - tempo máximo de 15 segundos na requisição

> No GitHub Pages, ative **Settings → Pages → Enforce HTTPS**.

## Tecnologias

- HTML5
- CSS3 (Flexbox, Grid, media queries, variáveis CSS)
- JavaScript puro (sem bibliotecas)
- Google Fonts (Barlow Condensed e Poppins)
- [FormSubmit](https://formsubmit.co) para envio do formulário por e-mail
- GitHub Pages para hospedagem

## Estrutura de pastas

```
site-institucional-lucas-solda/
├── index.html        # página principal
├── css/
│   └── index.css     # estilos e responsividade
├── js/
│   └── index.js      # menu, animações, formulário e proteções
├── img/              # logo, fundos e fotos dos serviços
└── README.md
```

## Configuração do formulário

No início do arquivo `js/index.js`, troque o e-mail que vai receber os pedidos:

```js
const EMAIL_ORCAMENTO = "SEU_EMAIL_REAL@gmail.com";
```

- No primeiro envio, o FormSubmit manda uma mensagem de ativação para esse e-mail. É preciso confirmar.
- Enquanto o e-mail não for configurado, o formulário abre o WhatsApp com o pedido já preenchido.

O número do WhatsApp fica na mesma parte do arquivo (`WHATSAPP`) e também nos links do `index.html`.

## Como rodar localmente

1. Clone o repositório ou baixe o `.zip`:
   ```bash
   git clone https://github.com/go-ingrid/site-institucional-lucas-solda.git
   ```
2. Abra a pasta do projeto.
3. Abra o arquivo `index.html` no navegador.

Não precisa de servidor nem de instalar nada.

## Contato

- WhatsApp: (21) 97970-0942
- Instagram: [@lucasgoncalves71](https://www.instagram.com/lucasgoncalves71)
- TikTok: [@arcanjowelding](https://www.tiktok.com/@arcanjowelding)

## Autoria

Desenvolvido por **Lucas Gonçalves**.

© 2026 Lucas Estruturas Metálicas e Soldagem.
