# MotoGestor

Sistema web de gerenciamento de estoque e vendas de motocicletas, desenvolvido como parte da Atividade Curricular de Extensão (ACE 6), em atendimento às necessidades da PRIME PROMOTORA DE VENDAS LTDA., em Senador Pompeu – CE.

O MotoGestor foi desenvolvido para facilitar o controle administrativo de motocicletas, o acompanhamento do estoque e o registro de vendas, reunindo essas operações em uma única aplicação.

## Funcionalidades

- Autenticação de administrador.
- Painel principal com indicadores de estoque e vendas.
- Cadastro de motocicletas.
- Listagem e consulta de motocicletas cadastradas.
- Pesquisa por fabricante, modelo e cor.
- Filtros por situação.
- Edição dos dados das motocicletas.
- Exclusão de motocicletas, conforme as regras do sistema.
- Registro de vendas.
- Atualização automática da situação da motocicleta após a venda.
- Histórico de vendas.
- Persistência dos dados em banco de dados MongoDB.

## Tecnologias utilizadas

### Frontend
- React
- Vite
- JavaScript
- Axios
- CSS

### Backend
- Node.js
- Express
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

## Estrutura do projeto

```text
motogestor/
├── backend/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── README.md
└── .gitignore
```

## Requisitos

- Node.js instalado.
- npm instalado.
- Docker instalado, para executar o MongoDB em contêiner, caso não exista uma instância local disponível.
- Navegador atualizado.

## Instalação e configuração

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
cd motogestor
```

### 2. Configurar o MongoDB

Uma opção para executar o MongoDB com Docker é:

```bash
docker run -d --name motogestor-mongo -p 27018:27017 -v motogestor-mongo-data:/data/db mongo:7.0
```

Esse comando cria um contêiner e um volume persistente para os dados.

Se o contêiner já existir, não é necessário criá-lo novamente.

### 3. Configurar o backend

Acesse a pasta:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env` a partir do `.env.example` e configure as variáveis necessárias.

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure os valores de conexão com o MongoDB, autenticação JWT e administrador.

Inicie o servidor:

```bash
npm run dev
```

O backend utiliza a porta 5000 por padrão.

### 4. Configurar o frontend

Abra outro terminal e acesse:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env`:

```powershell
Copy-Item .env.example .env
```

Configure o endereço da API no arquivo.

Inicie o frontend:

```bash
npm run dev
```

O endereço de acesso será informado pelo Vite no terminal.

## Variáveis de ambiente

O projeto utiliza arquivos `.env` separados para o backend e o frontend.

- `backend/.env`: configurações do servidor, banco de dados, autenticação e administrador.
- `frontend/.env`: endereço da API utilizada pela aplicação React.

Os arquivos `.env` reais não devem ser enviados ao GitHub. Utilize os arquivos `.env.example` como modelos de configuração.

## Execução

Para utilizar o MotoGestor localmente, mantenha em execução:

1. O MongoDB.
2. O servidor backend.
3. O servidor frontend.

Acesse o endereço disponibilizado pelo Vite para utilizar a aplicação.

## Testes realizados

Foram realizados testes manuais das principais funcionalidades:

- Autenticação administrativa.
- Abertura do painel principal.
- Cadastro e listagem de motocicletas.
- Pesquisa e filtros.
- Edição e exclusão de motocicletas.
- Registro de vendas.
- Atualização automática da situação das motocicletas.
- Histórico de vendas.
- Persistência dos dados após atualização da página.

## Objetivo do projeto

O MotoGestor tem como objetivo oferecer uma solução digital para auxiliar o gerenciamento das operações comerciais relacionadas ao estoque e à venda de motocicletas, contribuindo para a organização das informações e a eficiência dos processos administrativos.

## Projeto acadêmico

Desenvolvido no contexto da Atividade Curricular de Extensão (ACE 6).

**Organização atendida:** PRIME PROMOTORA DE VENDAS LTDA.

**Localidade:** Senador Pompeu – Ceará.