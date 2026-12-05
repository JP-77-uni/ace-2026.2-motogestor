# MotoGestor

Sistema web para controle de estoque e vendas de motocicletas, desenvolvido na Atividade Curricular de Extensão (ACE 6) para a **PRIME PROMOTORA DE VENDAS LTDA.**, em Senador Pompeu – CE.

O sistema reúne em uma só aplicação o cadastro das motos, o acompanhamento do estoque, o registro das vendas e os totais da loja. O acesso é restrito ao administrador.

<!-- Equipe: adicionar aqui os nomes dos integrantes e o orientador -->

## Sumário

1. [Funcionalidades](#funcionalidades)
2. [Tecnologias](#tecnologias)
3. [Requisitos](#requisitos)
4. [Passo a passo para rodar o projeto](#passo-a-passo-para-rodar-o-projeto)
5. [Uso diário](#uso-diário)
6. [Variáveis de ambiente](#variáveis-de-ambiente)
7. [Comandos disponíveis](#comandos-disponíveis)
8. [Estrutura do projeto](#estrutura-do-projeto)
9. [Como o sistema funciona](#como-o-sistema-funciona)
10. [Referência da API](#referência-da-api)
11. [Modelos de dados](#modelos-de-dados)
12. [Segurança](#segurança)
13. [Testes](#testes)
14. [Solução de problemas](#solução-de-problemas)
15. [Trabalhando em equipe com Git](#trabalhando-em-equipe-com-git)
16. [Backup dos dados](#backup-dos-dados)
17. [Colocando em produção](#colocando-em-produção)
18. [Limitações conhecidas](#limitações-conhecidas)

---

## Funcionalidades

**Acesso**
- Login do administrador com sessão que expira (8 horas por padrão).
- Quando a sessão termina, o sistema volta para o login com um aviso.
- Limite de tentativas de login para dificultar tentativas de adivinhar a senha.

**Visão geral**
- Resumo do estoque (motos à venda, disponíveis, reservadas e vendidas).
- Indicadores: faturamento registrado, ticket médio, valor em estoque e reservadas.
- Gráfico da distribuição do estoque por situação.
- Últimas vendas e últimas motos cadastradas.
- Atalhos para cadastrar moto e registrar venda.

**Estoque**
- Cadastro, edição e exclusão de motos.
- Visualização em cartões ou em lista (a escolha fica salva no navegador).
- Busca instantânea por fabricante, modelo, placa, cor ou ano. Ignora acentos e aceita várias palavras (por exemplo, `azul 2021`).
- Filtro por situação (disponível, reservada, vendida) com a contagem de cada uma.
- Placa exibida no formato de placa Mercosul. Cada cartão traz uma ilustração da moto na cor cadastrada.
- Exclusão com confirmação.
- Exportação do que está na tela para planilha (CSV que abre no Excel).

**Vendas**
- Registro de venda de moto disponível ou reservada. A situação da moto muda para "vendida" automaticamente.
- Histórico com filtro por período.
- Totais do período: valor vendido, quantidade de vendas e ticket médio.
- Forma de pagamento: Pix, dinheiro, cartão, financiamento ou outro.
- Exportação para planilha.

**Cuidados com os dados**
- Validação dos campos com mensagens em português (placa, chassi, preço, ano e data da venda).
- Placa e chassi não podem se repetir.
- Mensagens de erro que dizem o motivo real (campo inválido, conflito, servidor fora do ar, sessão expirada).

---

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 19, Vite 7, React Router 7, Axios, lucide-react, CSS puro |
| Backend | Node.js, Express 5, Mongoose 8, JSON Web Token, bcryptjs, Zod 4, Helmet, express-rate-limit, CORS, dotenv |
| Banco de dados | MongoDB 7 (executado em Docker) |
| Testes | Executor nativo do Node (`node --test`) |
| Fontes | Plus Jakarta Sans e Barlow Condensed, carregadas do Google Fonts |

---

## Requisitos

- **Node.js 20.19 ou superior** (o projeto foi executado com Node 24) e **npm**.
- **Docker Desktop**, para rodar o MongoDB em contêiner. Pode ser dispensado se houver um MongoDB instalado na máquina.
- **Git**.
- Navegador atualizado.
- Internet, para carregar as fontes do Google Fonts. Sem ela o sistema funciona, mas com uma fonte de reserva.

Para conferir o que já está instalado:

```bash
node -v
npm -v
docker --version
git --version
```

---

## Passo a passo para rodar o projeto

Os comandos abaixo funcionam no PowerShell, no Prompt de Comando e em terminais Linux/macOS, salvo onde indicado.

### 1. Baixar o projeto

```bash
git clone https://github.com/JP-77-uni/ace-2026.2-motogestor.git
cd ace-2026.2-motogestor/motogestor
```

A pasta `motogestor` é a que contém `backend/` e `frontend/`. Todos os comandos seguintes partem dela.

### 2. Ligar o MongoDB

Abra o **Docker Desktop** e espere aparecer "Engine running". Na primeira vez, crie o contêiner:

```bash
docker run -d --name motogestor-mongo -p 27018:27017 -v motogestor-mongo-data:/data/db mongo:7.0
```

O volume `motogestor-mongo-data` guarda os dados mesmo que o contêiner seja removido. Nas próximas vezes não crie de novo, apenas inicie:

```bash
docker start motogestor-mongo
```

Para conferir se está no ar:

```bash
docker ps
```

Deve aparecer `motogestor-mongo` com a porta `27018`.

### 3. Configurar e iniciar o backend

```bash
cd backend
npm install
```

Crie o arquivo `.env` a partir do modelo.

No PowerShell:

```powershell
Copy-Item .env.example .env
```

No Linux ou macOS:

```bash
cp .env.example .env
```

Abra o `.env` e ajuste:

1. **`JWT_SECRET`**: gere uma chave própria com o comando abaixo e cole o resultado.

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

2. **`ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`**: dados do primeiro administrador. A senha precisa ter pelo menos 8 caracteres.
3. **`MONGODB_URI`**: se você usou o comando do passo 2, o valor padrão do `.env.example` já está correto.
4. **`FRONTEND_URL`**: endereço do site. Para o ambiente local, o padrão serve. Veja [Variáveis de ambiente](#variáveis-de-ambiente) para liberar mais de um endereço.

Inicie o servidor:

```bash
npm run dev
```

Na primeira execução, o administrador é criado automaticamente. O terminal deve mostrar:

```text
MongoDB conectado
Administrador criado
MotoGestor disponível na porta 5000
```

Deixe esse terminal aberto.

### 4. Configurar e iniciar o frontend

Abra **outro terminal**, na pasta `motogestor`:

```bash
cd frontend
npm install
```

Crie o `.env`:

```powershell
Copy-Item .env.example .env
```

O arquivo contém apenas o endereço da API:

```text
VITE_API_URL=http://127.0.0.1:5000/api
```

Inicie:

```bash
npm run dev
```

O Vite mostra o endereço no terminal, normalmente `http://localhost:5173`.

### 5. Entrar no sistema

Abra o endereço do Vite no navegador e entre com o e-mail e a senha definidos em `ADMIN_EMAIL` e `ADMIN_PASSWORD`.

> Se o login mostrar "Sem conexão com o servidor", confira se o backend está rodando e se o endereço do navegador é o mesmo que está em `FRONTEND_URL`. Veja [Solução de problemas](#solução-de-problemas).

---

## Uso diário

O MongoDB **não inicia sozinho** quando o computador liga. Para usar o sistema, siga sempre esta ordem:

1. Abrir o Docker Desktop e esperar o "Engine running".
2. `docker start motogestor-mongo`
3. Backend: na pasta `backend`, `npm run dev`.
4. Frontend: na pasta `frontend`, `npm run dev`.
5. Abrir o endereço do Vite no navegador.

Para encerrar, use `Ctrl+C` nos dois terminais. O contêiner do Mongo pode continuar ligado.

---

## Variáveis de ambiente

Os arquivos `.env` reais **nunca** vão para o GitHub. O repositório traz apenas os modelos `.env.example`.

### `backend/.env`

| Variável | Obrigatória | Descrição | Exemplo |
| --- | --- | --- | --- |
| `PORT` | Não | Porta do servidor. Padrão: 5000. | `5000` |
| `MONGODB_URI` | Sim | Endereço do banco de dados. | `mongodb://127.0.0.1:27018/motogestor` |
| `JWT_SECRET` | Sim | Chave que assina os tokens de login. Mínimo de 32 caracteres e não pode ser o texto de exemplo. | gerada com `randomBytes` |
| `JWT_EXPIRES_IN` | Não | Duração da sessão. Padrão: 8 horas. | `8h` |
| `FRONTEND_URL` | Sim | Endereço(s) do site que podem usar a API. Para mais de um, separe por vírgula. | `http://localhost:5173,http://127.0.0.1:5173` |
| `ADMIN_NAME` | Só na criação | Nome do primeiro administrador. | `Administrador` |
| `ADMIN_EMAIL` | Só na criação | E-mail do primeiro administrador. | `admin@loja.com` |
| `ADMIN_PASSWORD` | Só na criação | Senha do primeiro administrador (mínimo 8 caracteres). | uma senha forte |
| `TRUST_PROXY` | Não | Use `1` quando o servidor estiver atrás de um proxy (como o Nginx). | `1` |

Observações:

- As variáveis `ADMIN_*` só são usadas quando o usuário ainda não existe. **Mudar a senha no `.env` depois não troca a senha do administrador já criado.** Para isso, use o comando [`npm run admin:senha`](#comandos-disponíveis).
- Depois de editar o `.env`, pare o backend com `Ctrl+C` e inicie de novo. O `nodemon` não reinicia por mudança no `.env`.
- O navegador trata `localhost` e `127.0.0.1` como endereços diferentes. Se acessar o site por um deles, ele precisa estar em `FRONTEND_URL`.

### `frontend/.env`

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `VITE_API_URL` | Endereço da API usado pelo site. Se não for definida, o site usa `http://127.0.0.1:5000/api`. | `http://127.0.0.1:5000/api` |

O Vite lê essa variável quando o site é iniciado ou construído. Depois de alterar, reinicie o `npm run dev` ou gere o build de novo.

---

## Comandos disponíveis

### Backend (pasta `backend`)

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor com reinício automático (`nodemon`). |
| `npm start` | Inicia o servidor sem reinício automático, para produção. |
| `npm test` | Roda os testes automáticos. Não precisa de banco de dados. |
| `npm run admin:senha -- "NovaSenha123"` | Troca a senha do administrador. Usa o e-mail de `ADMIN_EMAIL`, ou o e-mail passado como segundo argumento. |

Exemplo para trocar a senha de outro e-mail:

```bash
npm run admin:senha -- "NovaSenha123" outro@loja.com
```

### Frontend (pasta `frontend`)

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o site em modo de desenvolvimento. |
| `npm run build` | Gera a versão final na pasta `dist/`. |
| `npm run preview` | Abre a versão gerada pelo `build` para conferência. |

---

## Estrutura do projeto

```text
ace-2026.2-motogestor/
├── README.md
├── .gitignore
└── motogestor/
    ├── backend/
    │   ├── .env.example
    │   ├── package.json
    │   ├── scripts/
    │   │   └── redefinir-senha.js        Troca a senha do administrador
    │   ├── src/
    │   │   ├── server.js                 Inicia: valida .env, conecta ao banco, cria o admin, sobe o servidor
    │   │   ├── app.js                    Monta o Express: segurança, limites, rotas e erros
    │   │   ├── config/
    │   │   │   ├── env.js                Validação das variáveis de ambiente
    │   │   │   ├── database.js           Conexão com o MongoDB
    │   │   │   └── admin.js              Criação do primeiro administrador
    │   │   ├── middleware/
    │   │   │   ├── auth.js               Verificação do token de login
    │   │   │   └── errors.js             Respostas de erro padronizadas
    │   │   ├── models/
    │   │   │   ├── User.js
    │   │   │   ├── Motorcycle.js
    │   │   │   └── Sale.js
    │   │   ├── routes/
    │   │   │   ├── auth.js
    │   │   │   ├── motorcycles.js
    │   │   │   ├── sales.js
    │   │   │   └── dashboard.js
    │   │   └── utils/
    │   │       └── validators.js         Regras de validação (Zod)
    │   └── tests/
    │       ├── admin.test.js
    │       ├── api.test.js
    │       ├── env.test.js
    │       └── validators.test.js
    └── frontend/
        ├── .env.example
        ├── index.html
        ├── package.json
        ├── vite.config.js
        ├── public/
        │   └── favicon.svg
        └── src/
            ├── main.jsx                  Ponto de entrada
            ├── App.jsx                   Rotas e proteção de acesso
            ├── styles.css                Todo o visual do sistema
            ├── services/
            │   └── api.js                Cliente HTTP (Axios) e tratamento de sessão
            ├── utils/
            │   ├── auth.js               Sessão: token, usuário, validade e avisos
            │   ├── errors.js             Mensagens de erro para o usuário
            │   ├── format.js             Moeda, datas e formas de pagamento
            │   ├── colors.js             Nome da cor da moto para cor na tela
            │   └── csv.js                Exportação de planilha
            ├── components/
            │   ├── Layout.jsx            Menu lateral e estrutura das telas
            │   ├── Modal.jsx             Janela de diálogo acessível
            │   ├── MotorcycleForm.jsx    Formulário de cadastro e edição
            │   ├── MotorcycleCard.jsx    Cartão de moto do estoque
            │   ├── SalesLedger.jsx       Lista de vendas
            │   ├── Donut.jsx             Gráfico de rosca
            │   ├── MotoArt.jsx           Ilustração da moto
            │   ├── Plate.jsx             Placa
            │   ├── Status.jsx            Etiqueta de situação
            │   ├── BrandMark.jsx         Logotipo
            │   ├── HeroDeco.jsx          Detalhes decorativos
            │   └── ErrorBoundary.jsx     Tela amigável em caso de falha
            └── pages/
                ├── Login.jsx
                ├── Dashboard.jsx
                ├── Motorcycles.jsx
                └── Sales.jsx
```

O backend também tem os arquivos `diagnostico-login.js` e `teste-api.js`, scripts auxiliares de diagnóstico usados durante o desenvolvimento.

---

## Como o sistema funciona

### Fluxo geral

```text
Navegador (React)  ──HTTP/JSON──▶  API (Express)  ──Mongoose──▶  MongoDB
   porta 5173                        porta 5000                    porta 27018
```

### Frontend

- **Rotas:** `/login`, `/` (visão geral), `/motocicletas` (estoque) e `/vendas`. Qualquer endereço desconhecido volta para `/`.
- **Proteção:** as telas internas só abrem com um token válido. O token fica em `sessionStorage` e some quando a aba é fechada.
- **Sessão:** o `api.js` anexa o token a cada requisição. Se o servidor responder 401, o sistema limpa a sessão, avisa e volta para o login.
- **Erros:** `utils/errors.js` transforma a resposta do servidor em uma mensagem clara. Distingue falta de conexão, demora do servidor, excesso de tentativas e erro de validação.
- **Estoque:** a lista é carregada uma vez e filtrada na própria tela, por isso a busca é instantânea.
- **Atalhos:** os endereços `/motocicletas?novo=1` e `/vendas?novo=1` abrem direto a janela de cadastro. A Visão geral usa esses atalhos.
- **Exportação:** gera um CSV com separador `;`, vírgula decimal e marca de codificação (BOM), para abrir direto no Excel. Exporta somente o que está na tela, já filtrado.
- **Visual:** menu lateral escuro em azul-marinho, azul vivo como cor de ação e verde-limão como destaque. Cartões brancos com cantos arredondados. As cores e medidas ficam no início do `styles.css`.

### Backend

- **Início (`server.js`):** valida o `.env`, conecta ao MongoDB, cria o administrador se necessário e sobe o servidor. Se algo falhar, mostra uma mensagem em português dizendo o que fazer.
- **Aplicação (`app.js`):** aplica Helmet, CORS restrito ao `FRONTEND_URL`, limite de tamanho do corpo (20 KB), limite de tentativas e as rotas. Rotas desconhecidas e erros respondem sempre em JSON.
- **Autenticação:** todas as rotas, exceto `/api/health` e `/api/auth/login`, exigem o cabeçalho `Authorization: Bearer <token>`.
- **Validação:** cada cadastro e cada venda passam pelo Zod antes de tocar no banco. A primeira falha vira a mensagem principal e a lista completa vai em `errors`.

### Regras de negócio

- Uma moto não pode ser cadastrada já como "vendida". Para isso existe o registro de venda.
- Ao registrar uma venda, a moto passa para "vendida" em uma operação atômica. Se duas pessoas tentarem vender a mesma moto ao mesmo tempo, só a primeira conclui.
- Se salvar a venda falhar, a moto volta ao estado anterior.
- Moto reservada pode ser vendida direto.
- Moto vendida não pode ser editada.
- Só é possível excluir moto com situação "disponível" e sem histórico de venda.
- Placa e chassi não podem se repetir quando preenchidos.

### Regras de validação

| Campo | Regra |
| --- | --- |
| Fabricante | 2 a 60 caracteres |
| Modelo | 1 a 80 caracteres |
| Ano | Entre 1950 e o próximo ano |
| Cor | 2 a 40 caracteres |
| Preço e valor da venda | Maior que zero e até R$ 10.000.000 |
| Placa | Opcional. Aceita `ABC1D23` ou `ABC1234`. Espaços e hífen são removidos e as letras viram maiúsculas. |
| Chassi | Opcional. 5 a 25 letras e números. |
| Descrição e observações | Até 500 caracteres |
| Data da venda | Não pode estar no futuro e deve ser a partir do ano 2000 |

---

## Referência da API

Endereço base: `http://127.0.0.1:5000/api`

Rotas com a coluna **Login** marcada precisam do cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Login | Descrição |
| --- | --- | --- | --- |
| GET | `/health` | Não | Mostra se o servidor e o banco estão no ar. |
| POST | `/auth/login` | Não | Entra com `email` e `password`. Devolve `token` e `user`. Limite de 10 tentativas a cada 15 minutos. |
| GET | `/auth/me` | Sim | Devolve nome e e-mail do usuário logado. |
| GET | `/dashboard` | Sim | Totais do estoque, faturamento e as 5 últimas vendas. |
| GET | `/motorcycles` | Sim | Lista as motos. Aceita `search` (até 60 caracteres) e `status`. |
| GET | `/motorcycles/:id` | Sim | Detalhe de uma moto. |
| POST | `/motorcycles` | Sim | Cadastra uma moto. |
| PUT | `/motorcycles/:id` | Sim | Atualiza uma moto. |
| DELETE | `/motorcycles/:id` | Sim | Exclui uma moto. |
| GET | `/sales` | Sim | Lista as vendas. Aceita `start` e `end` no formato `AAAA-MM-DD`. |
| POST | `/sales` | Sim | Registra uma venda. |

### Exemplos de corpo

Cadastrar moto (`POST /motorcycles`):

```json
{
  "brand": "Honda",
  "model": "CG 160 Fan",
  "year": 2022,
  "color": "Vermelha",
  "price": 14500,
  "plate": "ABC1D23",
  "chassis": "",
  "description": "",
  "status": "disponivel"
}
```

Registrar venda (`POST /sales`):

```json
{
  "motorcycleId": "665f1c0e8a1b2c3d4e5f6a7b",
  "salePrice": 14000,
  "paymentMethod": "pix",
  "saleDate": "2026-12-04T12:00:00.000Z",
  "notes": "Entrada de R$ 2.000"
}
```

Formas de pagamento aceitas: `pix`, `dinheiro`, `cartao`, `financiamento`, `outro`.

Resposta de `GET /dashboard`:

```json
{
  "total": 6,
  "available": 4,
  "reserved": 1,
  "sold": 1,
  "revenue": 46600,
  "salesCount": 4,
  "recentSales": []
}
```

### Erros

Toda resposta de erro tem o formato:

```json
{
  "message": "Fabricante é obrigatório",
  "errors": [{ "field": "brand", "message": "Fabricante é obrigatório" }]
}
```

O campo `errors` aparece apenas em erros de validação.

| Código | Quando acontece |
| --- | --- |
| 400 | Campo inválido, JSON malformado ou identificador inválido. |
| 401 | Sem login, token inválido ou vencido, ou senha incorreta. |
| 404 | Moto ou endereço não encontrado. |
| 409 | Conflito: placa ou chassi repetidos, moto indisponível para venda, moto vendida que não pode ser editada ou excluída. |
| 413 | Dados enviados grandes demais. |
| 429 | Muitas tentativas ou requisições em pouco tempo. |
| 500 | Falha interna. O detalhe fica no terminal do servidor. |

---

## Modelos de dados

**User**

| Campo | Tipo | Observações |
| --- | --- | --- |
| `name` | texto | Obrigatório. |
| `email` | texto | Obrigatório, único, salvo em minúsculas. |
| `password` | texto | Hash bcrypt. Não é devolvido nas consultas. |
| `role` | texto | Hoje só existe `admin`. |

**Motorcycle**

| Campo | Tipo | Observações |
| --- | --- | --- |
| `brand`, `model`, `color` | texto | Obrigatórios. |
| `year` | número | Obrigatório. |
| `price` | número | Obrigatório, no mínimo 0,01. |
| `plate` | texto | Opcional, em maiúsculas. Único quando preenchido. |
| `chassis` | texto | Opcional, em maiúsculas. Único quando preenchido. |
| `description` | texto | Opcional. |
| `status` | texto | `disponivel` (padrão), `reservada` ou `vendida`. |

**Sale**

| Campo | Tipo | Observações |
| --- | --- | --- |
| `motorcycle` | referência | Moto vendida. |
| `motorcycleName` | texto | Nome da moto no momento da venda (fabricante e modelo). |
| `salePrice` | número | Valor da venda. |
| `paymentMethod` | texto | Uma das formas de pagamento aceitas. |
| `saleDate` | data | Data da venda. |
| `notes` | texto | Observações, até 500 caracteres. |

Todos os modelos guardam também `createdAt` e `updatedAt`.

---

## Segurança

- Senhas guardadas com hash (bcrypt) e nunca devolvidas pela API.
- Token de login assinado com `JWT_SECRET`, com validade definida em `JWT_EXPIRES_IN`.
- CORS liberado somente para o(s) endereço(s) em `FRONTEND_URL`.
- Cabeçalhos de segurança do Helmet.
- Limite de 10 tentativas de login a cada 15 minutos por endereço, e limite geral de requisições.
- Tamanho máximo do corpo das requisições: 20 KB.
- Toda entrada é validada antes de chegar ao banco. A busca escapa caracteres especiais.
- O servidor não inicia com `JWT_SECRET` fraco ou ausente.
- Arquivos `.env` fora do Git.
- O token fica em `sessionStorage`, então é apagado ao fechar a aba.

Cuidados que dependem de quem opera o sistema:

- Usar uma senha forte para o administrador.
- Nunca enviar o `.env` ao GitHub nem compartilhar a pasta do projeto com ele dentro.
- Usar HTTPS quando o sistema estiver na internet.

---

## Testes

### Backend

```bash
cd backend
npm test
```

São 27 testes automáticos, que **não precisam de banco de dados**:

| Arquivo | O que verifica |
| --- | --- |
| `validators.test.js` | Regras de moto e venda: placa, preço, ano, data e mensagens. |
| `env.test.js` | Validação do `.env`, lista de endereços e senha do administrador. |
| `admin.test.js` | Criação do primeiro administrador e casos em que ele já existe. |
| `api.test.js` | Login obrigatório, token vencido, rotas desconhecidas, JSON inválido, mensagens de validação e CORS. |

### Frontend

O frontend não tem testes automáticos no repositório. O `npm run build` confere se o código compila.

### Testes manuais com banco de dados

O fluxo completo contra o MongoDB real deve ser conferido manualmente depois de qualquer mudança importante:

1. Entrar no sistema.
2. Cadastrar, editar e excluir uma moto.
3. Marcar uma moto como reservada e vendê-la.
4. Conferir a venda no histórico e os totais na Visão geral.
5. Recarregar a página e confirmar que os dados continuam lá.
6. Exportar a planilha e abrir no Excel.

---

## Solução de problemas

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| `failed to connect to the docker API ... dockerDesktopLinuxEngine` | O Docker Desktop está fechado. | Abrir o Docker Desktop, esperar "Engine running" e repetir o comando. |
| `ECONNREFUSED 127.0.0.1:27018` ou "Não foi possível conectar ao MongoDB" | O contêiner do Mongo está parado. | `docker start motogestor-mongo`, depois reiniciar o backend. |
| `container name already in use` | O contêiner já foi criado. | Usar `docker start motogestor-mongo` em vez de `docker run`. |
| "Faltam variáveis no arquivo .env" | O `.env` não existe ou está incompleto. | Copiar o `.env.example` e preencher. |
| "JWT_SECRET precisa ser uma chave própria..." | Chave curta ou de exemplo. | Gerar uma chave com o comando da seção [Passo a passo](#3-configurar-e-iniciar-o-backend). |
| "ADMIN_PASSWORD precisa ter pelo menos 8 caracteres" | Senha curta ao criar o primeiro administrador. | Trocar no `.env` e reiniciar. |
| "A porta 5000 já está em uso" | Outro backend aberto. | Fechar o outro terminal com `Ctrl+C` ou mudar `PORT` no `.env`. |
| `[nodemon] app crashed` | O servidor parou por algum erro. | Ler as linhas **acima** dessa mensagem. Elas dizem o motivo. |
| Login mostra "Sem conexão com o servidor" | Backend desligado, ou endereço do navegador diferente de `FRONTEND_URL`. | Conferir se o backend está rodando e se o endereço (`localhost` ou `127.0.0.1`) está em `FRONTEND_URL`. Para saber, abra o Console do navegador (F12). |
| `Cannot GET /api` ao abrir a porta 5000 no navegador | Não é erro: não existe uma página nessa rota. | Testar `http://127.0.0.1:5000/api/health`, que deve mostrar `online`. |
| "Muitas tentativas de login" | Mais de 10 tentativas em 15 minutos. | Aguardar alguns minutos. |
| "Sua sessão terminou" | O token venceu (8 horas) ou o servidor foi reiniciado com outra chave. | Entrar de novo. |
| Mudei o `.env` e nada mudou | O backend não recarrega o `.env`. | Parar com `Ctrl+C` e rodar `npm run dev` de novo. |
| Mudei a senha no `.env` e o login continua com a antiga | A senha do `.env` só vale na criação do administrador. | `npm run admin:senha -- "NovaSenha123"` |
| `rs` não funciona no `nodemon` | O cursor não está no terminal certo. | Parar com `Ctrl+C` e iniciar de novo. |
| Dashboard ou lista mostram erro de carregamento | A API respondeu com erro. | No navegador, F12, aba Network, clicar na requisição com erro e ver a resposta. O detalhe também aparece no terminal do backend. |

---

## Trabalhando em equipe com Git

### Configuração recomendada no Windows

O repositório usa fim de linha `LF`, mas o Windows costuma gravar `CRLF`. Sem ajuste, o Git mostra dezenas de arquivos como modificados sem mudança real. Configure uma vez:

```bash
git config core.autocrlf true
```

### Fluxo de trabalho

```bash
git checkout -b nome-da-sua-branch      # criar uma branch para sua tarefa
git status                              # ver o que mudou
git add pasta-ou-arquivo                # incluir só o que você revisou
git commit -m "mensagem clara"
git fetch origin                        # ver se alguém enviou algo novo
git push -u origin nome-da-sua-branch
```

Depois, abra um **Pull Request** no GitHub para a branch principal do projeto e peça a revisão de outro integrante. Depois do merge, quem estiver na equipe atualiza com `git pull`.

### Cuidados

- Evite `git add .` sem olhar o `git status`. Confira se o `.env` não aparece na lista (só o `.env.example`).
- O `package-lock.json` costuma aparecer como modificado só por causa do `npm install`. Se você não alterou dependências, descarte com `git restore caminho/package-lock.json`.
- Não suba a pasta `node_modules`.

---

## Backup dos dados

Os dados ficam no volume Docker `motogestor-mongo-data`. Remover o contêiner **não** apaga o volume, mas apagar o volume apaga tudo. Faça cópias de segurança com regularidade.

**Criar o backup** (com o contêiner ligado):

```bash
docker exec motogestor-mongo mongodump --db=motogestor --archive=/tmp/motogestor.gz --gzip
docker cp motogestor-mongo:/tmp/motogestor.gz ./motogestor-backup.gz
```

Guarde o arquivo `motogestor-backup.gz` fora do computador da loja (nuvem ou pendrive).

**Restaurar o backup** (substitui os dados atuais):

```bash
docker cp ./motogestor-backup.gz motogestor-mongo:/tmp/motogestor.gz
docker exec motogestor-mongo mongorestore --archive=/tmp/motogestor.gz --gzip --drop
```

O nome do banco (`motogestor`) é o que aparece no final do `MONGODB_URI`.

---

## Colocando em produção

Antes de entregar o sistema para uso real:

1. **Banco novo:** usar um banco limpo, sem os dados de teste.
2. **Senha do administrador:** definir uma senha forte. Se o administrador já foi criado com outra, trocar com `npm run admin:senha`.
3. **`JWT_SECRET`:** gerar uma chave nova e exclusiva para o ambiente.
4. **`FRONTEND_URL`:** colocar o endereço real do site.
5. **`VITE_API_URL`:** colocar o endereço real da API. Essa variável é lida na hora do build.
6. **Backend:** rodar com `npm start` (por exemplo, sob um gerenciador de processos para reiniciar sozinho em caso de falha). Se estiver atrás de um proxy, definir `TRUST_PROXY=1`.
7. **Frontend:** gerar com `npm run build` e publicar o conteúdo da pasta `dist/` em um servidor web. Configurar o servidor para devolver o `index.html` em qualquer endereço, porque o site usa rotas do lado do navegador.
8. **HTTPS:** usar HTTPS no site e na API.
9. **Backup:** combinar uma rotina de cópia de segurança, como descrito na seção anterior.

---

## Limitações conhecidas

- Existe um único perfil de acesso (administrador). Não há tela para criar outros usuários.
- Vendas não podem ser editadas nem canceladas depois de registradas.
- Não há envio de fotos das motos. A imagem de cada cartão é uma ilustração tingida com a cor cadastrada.
- As listas carregam até 1000 registros.
- A exportação gera CSV, sem formatação de planilha.
- O frontend não tem testes automáticos.

---

## Projeto acadêmico

Desenvolvido na Atividade Curricular de Extensão (ACE 6).

**Organização atendida:** PRIME PROMOTORA DE VENDAS LTDA.

**Localidade:** Senador Pompeu, Ceará.
