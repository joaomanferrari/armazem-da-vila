# Armazém da Vila

Mercado online desenvolvido para o teste de estágio em desenvolvimento web da REMOPT. O catálogo mostra preço e saldo de 12 produtos em uma grade responsiva. É possível buscar por nome, filtrar por categoria e montar a cesta. O histórico conserva o preço praticado em cada venda.

## Executar

Na raiz do repositório, com o Docker em execução e Docker Compose instalado, rode:

```sh
docker compose up --build
```

Abra [o mercado](http://localhost:3010) ou [a saúde da API](http://localhost:3011/health). A primeira construção baixa as imagens e dependências. Os Dockerfiles usam os arquivos de lock com npm ci. O Compose já fornece os valores locais. Para mudar as portas, defina WEB_PORT e API_PORT conforme .env.example.

O PostgreSQL usa o volume nomeado dados. O script db/init.sql cria as tabelas e carrega o catálogo na primeira inicialização do volume. Reiniciar os serviços conserva as vendas e os saldos. O INSERT do catálogo usa o nome único e ON CONFLICT DO NOTHING. A manteiga começa esgotada.

## Testes da API

Na raiz, com Docker:

```sh
docker compose run --build --rm api-tests
```

A suíte usa o executor de testes do Node, tsx e Supertest. O serviço test-db é um PostgreSQL separado, sem porta publicada e com armazenamento temporário. Antes de cada caso, a suíte limpa suas três tabelas e insere os produtos da prova. Há uma guarda para exigir o ambiente de teste e o host test-db. O último caso provoca uma violação de constraint e imprime o erro esperado no log do Express. O resultado desse caso é a reversão de todas as gravações.

## Teste do navegador

A demonstração e a suíte da API precisam apenas do Docker. Para o teste adicional de interface, use Node 22.13 ou superior e Playwright no host. Com as imagens da demonstração já construídas, use um **nome de projeto novo a cada execução** para começar com estoque inicial. A sobreposição de portas requer Compose 2.24.4 ou superior.

```sh
docker compose -p mercado-ensaio-1 -f docker-compose.yml -f compose.browser.yml up -d --no-build --wait
cd frontend
npm ci
npx playwright install chromium
npx playwright test
cd ..
docker compose -p mercado-ensaio-1 -f docker-compose.yml -f compose.browser.yml down --volumes
```

O navegador acessa a instância de ensaio em 3110. A suíte verifica a grade em desktop e celular, as imagens locais, a busca, os filtros e a navegação pela cesta. O teste de compra usa pedidos reais nessa instância e consome o estoque de aveia para simular outro cliente. O último comando remove o ambiente de ensaio e seu volume. Para usar Edge já instalado, defina `BROWSER_CHANNEL=msedge`. Use `BROWSER_BASE_URL` para apontar para outra instância de teste.

## Organização

| Caminho | Responsabilidade |
|---|---|
| db/init.sql | Esquema, chaves, restrições e catálogo inicial |
| backend/src/app.ts e controllers.ts | Rotas Express, parâmetros e respostas HTTP |
| backend/src/services/orders.ts | Validação, cálculo, transação e consultas de compras |
| backend/src/models.ts e middlewares/ | Modelos e relações Sequelize, conexão e tratamento de erros |
| backend/tests/ | Testes de integração com PostgreSQL |
| frontend/src/app/ | Páginas Next.js em React e TypeScript, tema MUI e provedores |
| frontend/src/components/ | Cabeçalho, cartões do catálogo, controles de quantidade e cesta |
| frontend/src/store/ e services/ | Slice Redux Toolkit, persistência, cliente HTTP, tipos e metadados do catálogo |
| frontend/public/img/ | Fotografias locais, copiadas para a imagem final do frontend |
| frontend/tests/ | Jornada de compra e verificação do catálogo no Playwright |
| docker-compose.yml | Serviços, rede, saúde e volume |

## API

As listas são arrays JSON. Os detalhes retornam um objeto. Os preços e totais estão em centavos.

| Método | Caminho | Entrada | Resposta de sucesso |
|---|---|---|---|
| GET | /health | — | 200 e status ok após conexão ao banco |
| GET | /api/products | — | 200 e catálogo ordenado por nome |
| GET | /api/products/:id | ID inteiro positivo | 200 e produto |
| POST | /api/orders | Objeto com array items de productId e quantity | 201 e compra completa |
| GET | /api/orders | — | 200 e compras a partir da mais recente |
| GET | /api/orders/:id | ID inteiro positivo | 200 e compra com itens e nomes dos produtos |

Exemplo de corpo de POST para duas unidades de arroz:

```json
{ "items": [{ "productId": 1, "quantity": 2 }] }
```

Exemplo de resposta com o preço inicial. ID e horário variam conforme a execução.

```json
{
  "id": 1, "purchasedAt": "2026-12-11T20:36:05.732Z", "totalCents": 1298,
  "items": [{
    "id": 1, "orderId": 1, "productId": 1, "quantity": 2, "unitPriceCents": 649,
    "product": { "id": 1, "name": "Arroz agulhinha · 1 kg" }
  }]
}
```

Carrinho vazio, ID inválido, quantidade inválida ou repetição de produto retornam 400. Produto ou compra inexistente retorna 404. Saldo insuficiente retorna 409. Uma falha inesperada retorna 500. Exemplo de conflito:

```json
{ "error": "Estoque insuficiente para Manteiga · 200 g. Disponível: 0." }
```

## Como a compra funciona

O serviço aceita apenas IDs e quantidades como fonte de dados da compra. Campos extras de preço são ignorados. Depois de validar o corpo, ele abre uma transação gerenciada do Sequelize. Busca todos os produtos com ORDER BY id e SELECT FOR UPDATE. Duas compras que disputam o mesmo produto precisam aguardar a liberação da linha. A ordenação faz ambas solicitarem os bloqueios na mesma sequência.

Com as linhas bloqueadas, o serviço verifica os saldos e calcula o total pelos preços do banco. Grava Order, grava OrderItem com o preço daquele instante e baixa os estoques. Todas essas operações usam a mesma transação. Se ocorrer qualquer exceção, o Sequelize solicita rollback. A constraint de estoque não negativo também protege a tabela. As chaves estrangeiras garantem que cada linha referencie um pedido e um produto existentes.

Os valores monetários são INTEGER. Dez e vinte centavos somam exatamente trinta. O cálculo recusa pedidos cujo total ultrapassaria 2.147.483.647 centavos. A conversão em reais acontece na apresentação.

## Como a interface acompanha o estoque

A busca aceita nomes sem acentos e pode ser combinada com os filtros Mercearia, Frescos e Ovos e laticínios. As categorias e imagens são metadados do catálogo no frontend, em `frontend/src/services/catalog.ts`. A API continua sendo a fonte dos preços e estoques.

A cesta Redux guarda pares de produto e quantidade. No desktop, o resumo acompanha a rolagem. No celular, a cesta abre em um painel pelo cabeçalho ou pela barra inferior exibida quando há itens. O reducer aplica o limite de estoque conhecido, e os componentes calculam os subtotais e o total estimado. O navegador restaura a cesta do localStorage após a hidratação. Quando o armazenamento está indisponível, a cesta funciona em memória.

Durante o envio, a interface bloqueia a finalização. Após sucesso, limpa a cesta, mostra o total confirmado e consulta o estoque. Em erro, conserva a cesta e recarrega os saldos. Uma linha que excede o novo estoque precisa ser ajustada ou removida. Ao abrir o histórico, a página consulta a API novamente.

O navegador chama /api na mesma origem da página. Uma regra do Next encaminha a requisição para http://api:3001 na rede privada do Compose. O backend acessa db:5432. Essa configuração dispensa liberar origens externas por CORS.

## Origem das fotografias

Fotografias ilustrativas baixadas e armazenadas em `frontend/public/img`. A [licença Pexels](https://www.pexels.com/license/) permite o uso em lojas virtuais e a adaptação. Os links abaixo identificam as páginas originais.

- [arroz](https://www.pexels.com/photo/rice-grains-on-a-wooden-plate-8251404/)
- [aveia](https://www.pexels.com/photo/black-pot-with-oats-11112771/)
- [azeite](https://www.pexels.com/photo/bottle-of-olive-oil-16486887/)
- [banana](https://www.pexels.com/photo/close-up-shot-of-bananas-on-a-plate-6146115/)
- [cafe](https://www.pexels.com/photo/roasted-coffee-beans-in-rustic-bowl-display-28758736/)
- [farinha](https://www.pexels.com/photo/a-flour-on-the-bowl-6937474/)
- [feijao](https://www.pexels.com/photo/close-up-of-dried-pinto-beans-background-35253643/)
- [leite](https://www.pexels.com/photo/bottle-and-glass-of-milk-on-desk-5946733/)
- [penne](https://www.pexels.com/photo/close-up-shot-of-raw-penne-pasta-7804784/)
- [molho](https://www.pexels.com/photo/photo-of-a-black-spoon-in-a-pot-with-tomato-sauce-4871235/)
- [ovos](https://www.pexels.com/photo/natural-brown-eggs-in-a-rustic-carton-32405067/)
- [manteiga](https://www.pexels.com/photo/close-up-shot-of-a-wooden-butter-knife-and-a-butter-on-a-white-plate-8188933/)
- [despensa](https://www.pexels.com/photo/table-with-ingredients-to-make-a-pasta-16670238/)

## Limites e evolução

O histórico é compartilhado por toda a demonstração. A aplicação se destina ao uso local, com credenciais de demonstração e portas publicadas em loopback. O nome do produto no histórico vem do cadastro atual. O preço da linha permanece congelado. A cesta tem persistência por navegador.

Se uma resposta de compra se perder depois do commit, uma repetição manual pode criar outro pedido. Uma evolução seria adicionar chave de idempotência ao POST. Para um catálogo maior, caberiam paginação e consulta por nome no servidor. Administração de produtos e paginação são extras do enunciado e ficaram fora desta versão.

## Uso de IA e conferência

O Codex auxiliou na leitura do enunciado, implementação inicial, criação da prévia visual, integração da interface aprovada, testes e documentação. As fotografias são de banco de imagens e têm suas fontes listadas neste README.

A conferência incluiu build e inicialização pelo Docker Compose, checagem de tipos e lint nas duas aplicações e 11 testes da API com PostgreSQL, incluindo concorrência e rollback. Os dois testes Playwright passaram no Edge e cobriram desktop e viewport de celular, incluindo a jornada de compra, o conflito de estoque, a busca, os filtros e o carregamento local das imagens. Após reiniciar os containers de ensaio, o catálogo e as compras permaneceram iguais. A cobertura de acessibilidade inclui controles rotulados, foco e navegação da cesta pelo teclado. Uma auditoria com leitor de tela ainda está pendente.
