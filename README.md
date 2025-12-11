# NexDash - Sarfaty Frontend Challenge

Bem-vindo ao **NexDash**! Este projeto é uma solução completa de Dashboard para monitoramento e análise de máquinas industriais, desenvolvido como parte do desafio técnico para a vaga de Frontend Developer.

## 🚀 Tecnologias Utilizadas

O projeto foi construído com uma stack moderna focada em performance e manutenibilidade:

- **Core**: [React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Linguagem**: [TypeScript](https://www.typescriptlang.org/)
- **Estilização**:
  - [Material UI (MUI)](https://mui.com/) para componentes base
  - [Tailwind CSS](https://tailwindcss.com/) para utilitários de layout e estilo
- **Estado Global**: [Redux Toolkit](https://redux-toolkit.js.org/)
- **Mapas**: [MapLibre GL JS](https://maplibre.org/)
- **Internacionalização**: [i18next](https://www.i18next.com/)
- **Gráficos**: [Recharts](https://recharts.org/)
- **Exportação**: [jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/)

---

## 🛠️ Como Executar o Projeto

Siga os passos abaixo para rodar a aplicação em seu ambiente local:

### 1. Pré-requisitos

Certifique-se de ter o [Node.js](https://nodejs.org/) instalado (versão 18+ recomendada).

### 2. Instalação

Clone o repositório (se aplicável) e instale as dependências:

```bash
# Instalar dependências
npm install
```

### 3. Rodando em Desenvolvimento

Para iniciar o servidor de desenvolvimento:

```bash
npm run dev
```

O projeto estará acessível em `http://localhost:5173`.

### 4. Build de Produção

Para gerar a versão otimizada para produção:

```bash
npm run build
```

---

## 📦 Funcionalidades Principais

### 1. 📊 Dashboard Principais

Visão geral com Key Performance Indicators (KPIs) e lista de máquinas.

- **KPIs Dinâmicos**: Temperatura Média, Energia Total, OEE Global, etc.
- **Filtros**: Por localização e período.
- **Layout Responsivo**: Otimizado para desktop e mobile.

### 2. 🔍 Análise Detalhada

Página dedicada para análise aprofundada de equipamentos.

- **Gráficos Interativos**: Evolução de temperatura, vibração e consumo.
- **Comparativo**: Compare métricas entre diferentes máquinas da memsa fábricas.
- **Mapa**: Visualização geoespacial das máquinas (MapLibre).

### 3. ⚙️ Funcionalidades Extras

- **Autenticação Simulada**: Fluxo de Login/Logout com proteção de rotas.
- **Internacionalização (i18n)**: Suporte a múltiplos idiomas (PT-BR / EN).
- **Dark Mode**: Tema claro e escuro totalmente integrados.
- **Exportação**: Exportação de relatórios em CSV e PDF.

---

## 📂 Estrutura do Projeto

```
src/
├── assets/         # Imagens e ícones
├── components/     # Componentes reutilizáveis (Gráficos, Tabelas, Cards)
├── context/        # Contextos React (Tema, etc.)
├── db/             # Dados mockados e simulação de banco de dados
├── hooks/          # Hooks customizados
├── i18n/           # Configuração de tradução
├── store/          # Redux Store e Slices
├── theme/          # Configuração do tema MUI
├── types/          # Definições de tipos TypeScript
└── App.tsx         # Componente raiz e rotas
```

---

## 📸 Screenshots

### Dashboard Principal

![alt text](image.png)

---

Desenvolvido por **Pedro Henrique da Cruz Santos**
