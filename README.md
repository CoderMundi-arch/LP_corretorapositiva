# Positiva Corretora de Seguros — redesign (proposta CoderMundi)

Site institucional estático (HTML + CSS + JavaScript puro, sem build), criado do zero. Nenhum código, script ou plugin do site atual foi reaproveitado.

## Estrutura

```
index.html          página única (12 seções)
privacidade.html    política de privacidade (LGPD) do site
robots.txt          bloqueia indexação (ambiente de demonstração)
assets/css/style.css
assets/js/main.js   menu, soluções, assistente de cotação, FAQ, animações
assets/js/vendor/   GSAP 3.13 + ScrollTrigger + Lenis 1.1 (locais, sem CDN)
assets/fonts/       Manrope, DM Sans, Instrument Serif (woff2, auto-hospedadas)
assets/img/         fotos WebP, logos das seguradoras, og-image.jpg
assets/icons/       favicon SVG/PNG e apple-touch-icon
assets/video/       vídeo da loja (MP4 720×1280), prévia 240×240, pôster e miniatura
```

## Seções

Header fixo · Hero (foto em mosaico de 4 quadrantes, inspirado no símbolo da marca) · Seguradoras parceiras (faixa com pausa) · Soluções (lista interativa + foto; trilho deslizável no celular) · Assistente de cotação (5 etapas → mensagem pronta no WhatsApp) · Diferenciais · Sobre · Como funciona · Vídeos (4 reels) · FAQ · CTA final/contato · Rodapé.

**Vídeo flutuante** (mesmo padrão do site WV Tintas): bolha no canto inferior esquerdo com prévia muda em loop, que aparece depois do hero; ao tocar, abre um player em estilo Stories (som, pausa, barra de progresso, WhatsApp, compartilhar e "Solicitar cotação"). O visitante pode dispensar a bolha (vale até fechar a aba). O vídeo é do Instagram da Positiva e mostra o caminho até a loja física.

**Seção de vídeos** (`#videos`): 4 vídeos do Instagram da Positiva (saúde, plano empresarial, carro reserva, profissional liberal) em cards verticais com prévia muda só quando visíveis; ao tocar, abrem no mesmo player Stories. Originais em `referencia/video/reel-*-original.mp4`; títulos dos cards resumem o tema de cada vídeo e devem ser validados pelo cliente.

A seção de depoimentos foi omitida: não há avaliações públicas verificáveis.

## Assistente de cotação

Funciona só no navegador. Monta a mensagem e abre `https://wa.me/557141410026?text=...` apenas quando o visitante toca no botão; nada é enviado automaticamente nem armazenado.

## Pendências para a versão definitiva

- **Fotos de atendimento** (`atendimento-1/2.webp`, seção Como funciona): vêm de dois posts do Instagram da Positiva, com título, logo e @ removidos por edição. Originais em `referencia/posts-instagram/`.
- **Fotos da atendente** (botão de WhatsApp `atendente-wa.webp` e seção Diferenciais `atendente-recepcao.webp`): enviadas pela agência. Confirmar que é alguém da equipe e que autoriza o uso da imagem antes da versão definitiva.
- **Fotos**: todas são ilustrativas do Unsplash (licença gratuita). Substituir por fotos reais da equipe/escritório quando autorizadas.
- **Logotipo**: usamos os PNGs originais enviados pela agência (296×63, versão escura e branca). Pedir o arquivo vetorial (SVG/PDF) para ficar nítido em telas de alta resolução.
- **WhatsApp**: o site atual usa um link curto (`api.whatsapp.com/message/...`). Usamos `wa.me/557141410026`; confirmar se o número (71) 4141-0026 é WhatsApp Business.
- **CNPJ, registro SUSEP e endereço**: não constam nas fontes oficiais. O vídeo confirma que existe loja física, mas o endereço não aparece por escrito; incluir no rodapé após confirmação.
- **Instagram**: não foi possível ler o perfil sem login; validar identidade e fotos por lá.
- **Seguradoras**: as 12 marcas vêm da seção "Nossos Parceiros" do site atual; confirmar se a lista está atualizada.
- **Domínio / og:image**: trocar as URLs relativas por absolutas ao publicar no domínio definitivo e remover `noindex`/`robots.txt`.
- **Segurança do site atual**: a home atual exibe conteúdo de cassino injetado (provável SEO spam / WordPress comprometido). Recomendar auditoria.

## Prévia local

```
npx -y http-server@14.1.1 site -p 5540 -c-1
```
