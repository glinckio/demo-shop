# Demo Shop

Domínio de checkout de um e-commerce **fictício**, escrito para a demo do
[MeetBot](https://github.com/glinckio/meet-bot): o bot responde perguntas sobre este código numa
reunião do Teams, cruzando com as regras de negócio da base de conhecimento do MeetBot.

Não é uma loja de verdade: não há banco, HTTP nem UI. Só as regras de domínio em TypeScript puro.

```
src/
├─ money.ts                  # dinheiro em centavos
├─ orders/                   # status, cancelamento, reserva de estoque
├─ payments/                 # meios de pagamento, parcelamento, antifraude
├─ coupons/                  # validação e aplicação de cupons
├─ shipping/                 # frete grátis, prazo de entrega, reentrega
├─ refunds/                  # estorno total/parcial e prazos
└─ checkout/checkout.ts      # monta o total: cupom → frete → Pix
```

```bash
npm install
npm test
```
