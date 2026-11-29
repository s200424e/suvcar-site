# Suvcar Seminovos: site

Site da Suvcar Seminovos (Brasília/DF). HTML, CSS e JavaScript puros, sem dependências nem etapa de build.

## Páginas

- `index.html`: home com destaques, busca rápida, recém-chegados, marcas, faixas de preço, simulador de financiamento, venda/troca, sobre e contato
- `estoque.html`: estoque com filtros, ordenação e favoritos
- `veiculo.html?id=<id>`: página de cada veículo, com galeria, opcionais e botões de WhatsApp

## Atualizar conteúdo

- Carros: `js/estoque.js`
- Telefone, endereço, horários, textos e redes: `js/loja.js`
- Cores: `css/marca.css`
- Passo a passo: [COMO-ATUALIZAR-ESTOQUE.md](COMO-ATUALIZAR-ESTOQUE.md)

## Rodar localmente

```
python -m http.server 5173
```

Depois abra http://localhost:5173.
