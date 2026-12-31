# Roteiro de Viagem

Aplicativo web estático em portugues para organizar roteiros de viagem por dia e horario, controlar orçamento e montar checklist de mala offline no `localStorage`.

## Funcionalidades

- Múltiplos roteiros salvos localmente com exemplo inicial pronto para edicao.
- Atividades por dia e horario com endereco, custo estimado e categoria (Transporte, Hospedagem, Alimentacao e Passeio).
- Barra visual de orçamento consolidado e subtotal por categoria e por dia.
- Checklist de mala gerado automaticamente conforme clima (praia, frio, cidade, trabalho) e quantidade de dias.
- Exportação e importação de backup JSON com validação de tamanho (limite de 1 MB) e estrutura.
- Layout de impressão (`@media print`) para imprimir ou salvar em PDF.

## Execução local

Abra `index.html` diretamente no navegador ou sirva a pasta com um servidor estático:

```bash
python3 -m http.server 8000
```

## Publicacao na Vercel e GitHub Pages

O projeto não possui etapas de build nem dependências externas. Na Vercel, importe o repositório como site estático: os headers de seguranca (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP e CORP) já estao configurados em `vercel.json`. No GitHub Pages, basta publicar a branch principal na raiz.

## Verificação

```bash
python3 tests/verify.py
```

## Licença

MIT - 2026 Carlos.
