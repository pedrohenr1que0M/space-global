# Space Global - Central de Monitoramento de Missões Espaciais

**Integrantes:**

- Pedro Henrique Oliveira Marques — RM563054
- Pedro Mirabella Tonarque — RM563419
- Guilherme Mota Melo — RM565887

---

## Descrição do Projeto

Space Global é um aplicativo mobile desenvolvido em React Native com Expo que simula uma central de monitoramento de missões espaciais. A proposta é entregar uma interface funcional, visualmente temática e tecnicamente sólida, como se fosse o painel de controle de uma missão real.

O aplicativo permite acompanhar o status de múltiplas missões simultâneas, monitorar dados de telemetria em tempo real, gerenciar a tripulação e receber alertas automáticos quando parâmetros atingirem níveis críticos.

---

## Funcionalidades

- Dashboard principal com visão geral de todas as missões ativas
- Monitoramento de telemetria com dados simulados em tempo real: combustível, energia, oxigênio, temperatura, pressão, comunicação, estabilidade orbital, velocidade e altitude
- Alertas automáticos gerados quando sensores atingem níveis de aviso ou crítico
- Reconhecimento de alertas diretamente na tela de alertas
- Listagem de missões com filtro por status e busca por nome ou destino
- Tela de detalhes da missão com formulário de edição validado
- Listagem de tripulação com filtro por missão e status do tripulante
- Persistência local de dados com AsyncStorage
- Atualização automática de telemetria configurável

---

## Requisitos Técnicos Implementados

**Context API**  
O estado global da aplicação é gerenciado pelo `MissionContext`, localizado em `src/context/MissionContext.tsx`. Utiliza `useReducer` para controlar missões, alertas e configurações. O contexto é fornecido na raiz da aplicação via `MissionProvider` no `app/_layout.tsx`, tornando os dados acessíveis em todas as telas sem necessidade de prop drilling.

**AsyncStorage**  
A persistência local é implementada em `src/services/storage.ts`. Ao inicializar, o app tenta carregar missões, alertas e configurações salvas. Caso não existam dados salvos, carrega os dados mockados iniciais. Toda atualização de missão ou reconhecimento de alerta é automaticamente persistida.

**Expo Router**  
A navegação utiliza file-based routing do Expo Router. A estrutura de arquivos dentro da pasta `app/` define as rotas automaticamente. As abas principais ficam em `app/(tabs)/` e os detalhes de missão utilizam rota dinâmica `app/mission/[id].tsx`.

**Formulários com Validação**  
A tela de detalhes da missão (`app/mission/[id].tsx`) implementa formulário de edição com React Hook Form e validação de schema via Zod. Os campos nome, destino e descrição possuem validação de campo obrigatório e tamanho mínimo. O campo status utiliza seleção visual com chips. Erros são exibidos inline abaixo de cada campo.

**Design Visual Temático**  
O tema espacial é definido centralmente em `src/constants/theme.ts`, com paleta de cores escuras, acentos em ciano e azul elétrico, tipografia monoespaçada para dados numéricos e badges de status coloridos por nível de criticidade.

---

## Tecnologias Utilizadas

| Tecnologia | Versão | Finalidade |
|---|---|---|
| React Native | 0.85.3 | Framework mobile |
| Expo | 56.0.9 | Plataforma de desenvolvimento |
| Expo Router | 56.2.9 | Navegação file-based |
| TypeScript | 6.0.3 | Tipagem estática |
| React Hook Form | 7.78.0 | Gerenciamento de formulários |
| Zod | 4.4.3 | Validação de schemas |
| AsyncStorage | 2.2.0 | Persistência local |
| React Native Reanimated | 4.3.1 | Animações |

---

## Estrutura do Projeto

```
space-global/
├── app/
│   ├── _layout.tsx              # Layout raiz, provider global e configuração do Stack
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Configuração das abas de navegação
│   │   ├── index.tsx            # Dashboard principal
│   │   ├── missions.tsx         # Listagem de missões com filtros
│   │   ├── telemetry.tsx        # Telemetria detalhada por missão
│   │   ├── crew.tsx             # Listagem de tripulação
│   │   └── alerts.tsx           # Central de alertas
│   └── mission/
│       └── [id].tsx             # Detalhes e edição de missão
├── src/
│   ├── components/
│   │   └── StatusBadge.tsx      # Componente reutilizável de badge de status
│   ├── constants/
│   │   ├── theme.ts             # Cores, fontes, espaçamentos e bordas
│   │   └── thresholds.ts        # Limites de alerta por parâmetro de telemetria
│   ├── context/
│   │   └── MissionContext.tsx   # Context API com useReducer para estado global
│   ├── hooks/
│   │   └── useTelemetrySimulator.ts  # Hook de simulação de telemetria
│   ├── services/
│   │   ├── mockData.ts          # Dados mockados de missões e gerador de alertas
│   │   └── storage.ts           # Funções de leitura e escrita no AsyncStorage
│   ├── types/
│   │   └── index.ts             # Interfaces e tipos TypeScript do projeto
│   └── utils/
│       └── telemetry.ts         # Funções utilitárias de status e formatação
├── app.json                     # Configuração do Expo
├── package.json                 # Dependências do projeto
└── tsconfig.json                # Configuração do TypeScript
```

---

## Como Executar o Projeto

### Pré-requisitos

- Node.js 18 ou superior
- npm 9 ou superior
- Expo Go instalado no dispositivo móvel, ou emulador Android/iOS configurado

### Passo a Passo

**1. Clonar o repositório**

```bash
git clone https://github.com/seu-usuario/space-global.git
cd space-global
```

**2. Instalar as dependências**

```bash
npm install --legacy-peer-deps
```

**3. Instalar dependências nativas**

```bash
npx expo install react-dom react-native-web
```

**4. Iniciar o servidor de desenvolvimento**

```bash
npx expo start
```

**5. Abrir no dispositivo**

- Escaneie o QR Code exibido no terminal com o aplicativo Expo Go (Android ou iOS)
- Ou pressione `a` para abrir no emulador Android
- Ou pressione `i` para abrir no simulador iOS
- Ou pressione `w` para abrir no simulador Web

---

## Arquitetura e Decisões Técnicas

### Gerenciamento de Estado

O Context API foi escolhido por ser nativo do React, sem dependências externas, e suficiente para o escopo do projeto. O `useReducer` organiza as mutações de estado de forma previsível, com actions tipadas que documentam todas as operações possíveis.

### Simulação de Telemetria

Os dados de telemetria são simulados com flutuações aleatórias a cada intervalo configurável (padrão: 5 segundos). A função `UPDATE_TELEMETRY` no reducer aplica variações pequenas nos sensores de missões ativas, simulando o comportamento de sensores reais.

### Sistema de Alertas

Os alertas são gerados automaticamente pela função `generateAlerts` em `src/services/mockData.ts`. Ela percorre todas as missões e compara os valores de telemetria com os thresholds definidos em `src/constants/thresholds.ts`. Alertas reconhecidos pelo operador são marcados como `acknowledged` e persistidos.

### Validação de Formulários

A combinação React Hook Form com Zod permite definir o schema de validação de forma declarativa e tipada. O `zodResolver` conecta o schema ao formulário, garantindo que os erros sejam exibidos apenas após a tentativa de submissão ou ao sair do campo.

### Persistência

O AsyncStorage armazena três chaves independentes: missões, alertas e configurações. Na inicialização, o app tenta carregar os dados salvos. Se não existirem (primeira execução), carrega os dados mockados e os salva imediatamente, garantindo que as próximas execuções partam do estado persistido.

---

## Telas do Aplicativo

**Dashboard (index.tsx)**  
Tela inicial com contadores de missões totais, ativas, alertas e críticos. Exibe banner de alerta crítico quando houver ocorrências. Lista as missões ativas com mini-painel de telemetria mostrando combustível, energia, oxigênio e comunicação.

**Missões (missions.tsx)**  
Lista todas as missões com filtro por status e campo de busca por nome ou destino. Cada card exibe nome, destino, descrição resumida, número de tripulantes e data de lançamento.

**Telemetria (telemetry.tsx)**  
Seletor de missão no topo. Para a missão selecionada, exibe todos os nove parâmetros de telemetria com valor atual, barra de progresso colorida por nível de criticidade e marcações visuais dos thresholds de aviso e crítico.

**Tripulação (crew.tsx)**  
Lista todos os tripulantes de todas as missões com opção de filtrar por missão. Exibe resumo com totais por status. Cada card mostra nome, cargo, nacionalidade, status e missão associada.

**Alertas (alerts.tsx)**  
Central de alertas com resumo de críticos, avisos e resolvidos. Filtros por nível e opção de exibir alertas já reconhecidos. Cada alerta mostra nível, missão, mensagem, valor do parâmetro e horário. Botão de reconhecimento disponível para alertas pendentes.

**Detalhes da Missão (mission/[id].tsx)**  
Exibe todas as informações da missão selecionada. Formulário de edição com validação para nome, destino, descrição e status. Painel de telemetria em grade com todos os sensores. Lista completa da tripulação com status individual.
