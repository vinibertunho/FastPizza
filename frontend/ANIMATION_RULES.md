# Regras de animação do FastPizza

Este documento define como implementar animações no frontend Next.js do FastPizza.

## Bibliotecas e responsabilidades

- **Lenis** controla o scroll suave da página. Ele é iniciado em `src/components/SmoothScroll.tsx` e sincronizado ao ticker do GSAP.
- **GSAP** controla movimento, entradas e transições animadas.
- **ScrollTrigger** é o plugin de scroll do GSAP. O nome correto do plugin solicitado é ScrollTrigger.
- **Tailwind CSS** é usado para compor estilos utilitários nos componentes. Regras visuais reutilizáveis e tokens existentes permanecem em `src/index.css`.
- **Next.js App Router** controla as URLs. A camada de animação deve reagir a mudanças de rota sem criar outro ciclo de scroll.

## Como adicionar uma animação de entrada

Use o atributo `data-gsap="reveal"` no elemento que deve entrar quando chegar à tela:

```tsx
<article data-gsap="reveal" className="rounded-2xl border p-4">
  Conteúdo
</article>
```

O `ScrollMotion` anima os elementos marcados com `data-gsap="page"` e `data-gsap="reveal"`. Use `page` para a área principal da rota e `reveal` para blocos individuais.

## Padrões visuais

- Prefira animar `transform` e `opacity`; evite animar propriedades que recalculam o layout, como largura, altura, margem e posição.
- Use deslocamentos pequenos, até 24 px, durações entre 0,35 s e 0,7 s, e easing `power2.out` para entradas.
- Use `ScrollTrigger` para conteúdo que entra durante o scroll. Dê preferência a `once: true` para não repetir animações sem necessidade.
- Não esconda texto essencial, preço, status de pedido, botões, mensagens de erro ou informações de acessibilidade atrás de uma animação.
- Evite parallax intenso, rolagem presa, animação infinita e efeitos que impeçam tocar, clicar, selecionar texto ou imprimir.
- Prefira `data-gsap` a seletores frágeis baseados em estrutura ou em nomes de classe de apresentação.

## Acessibilidade e dispositivos

- Respeite `prefers-reduced-motion`. O FastPizza usa scroll nativo e não executa animações de entrada quando a pessoa pede movimento reduzido.
- Mantenha transições curtas e discretas em telas pequenas. Não use `pin` em seções de conteúdo sem uma necessidade clara.
- A interface e a comanda precisam continuar compreensíveis quando o JavaScript da animação não executar.
- Não anime automaticamente a área de impressão. O CSS de impressão deve mostrar somente a comanda e manter sabores, personalizações e valores legíveis.

## Limpeza e sincronização

- Registre `ScrollTrigger` com `gsap.registerPlugin(ScrollTrigger)` antes de criar gatilhos.
- Em componentes React, use `useGSAP` de `@gsap/react` para limpar e reverter animações ao desmontar ou mudar de rota.
- A integração do Lenis com ScrollTrigger deve permanecer sincronizada: o evento de scroll chama `ScrollTrigger.update()` e o ticker do GSAP chama `lenis.raf()`.
- Ao mudar a rota ou conteúdo dinâmico, atualize as posições com `ScrollTrigger.refresh()`.
- Não crie um `requestAnimationFrame` independente para cada animação quando Lenis e GSAP já compartilham o ticker.

## Conteúdo personalizável dos pedidos

- Observações como “sem cebola” e “sem tomate” devem continuar visíveis e destacadas na comanda.
- Solicitações como “adicional de catupiry” devem aparecer em caixa alta e negrito, identificadas como **valor a confirmar** até a pizzaria informar o preço.
- Não some adicionais ao total nem crie preços sem regra e valor fornecidos pela pizzaria.
