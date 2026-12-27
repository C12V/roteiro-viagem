# Roteiro de Viagem

Aplicativo web estatico em portugues para organizar roteiros de viagem por dia e horario, controlar orcamento e montar checklist de mala offline no `localStorage`.

## Funcionalidades

- Multiplos roteiros salvos localmente com exemplo inicial pronto para edicao.
- Atividades por dia e horario com endereco, custo estimado e categoria (Transporte, Hospedagem, Alimentacao e Passeio).
- Barra visual de orcamento consolidado e subtotal por categoria e por dia.
- Checklist de mala gerado automaticamente conforme clima (praia, frio, cidade, trabalho) e quantidade de dias.
- Exportacao e importacao de backup JSON com validacao de tamanho (limite de 1 MB) e estrutura.
- Layout de impressao (`@media print`) para imprimir ou salvar em PDF.

## Execucao local

Abra `index.html` diretamente no navegador ou sirva a pasta com um servidor estatico:

```bash
python3 -m http.server 8000
```

## Publicacao na Vercel e GitHub Pages

O projeto nao possui etapas de build nem dependencias externas. Na Vercel, importe o repositorio como site estatico: os headers de seguranca (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP e CORP) ja estao configurados em `vercel.json`. No GitHub Pages, basta publicar a branch principal na raiz.

## Verificacao

```bash
python3 tests/verify.py
```

## Licenca

MIT - 2026 Carlos.
