# SPEC — CãoCalmo App (MVP)

## 1. Visão do Produto
PWA mobile-first (pagamento único, sem assinatura recorrente) para tutores de cães de apartamento no Brasil.
Foco exclusivo em 3 dores:
1. Xixi fora do tapete higiênico;
2. Latidos na porta, janela ou elevador;
3. Ansiedade de separação / destruição ao ficar sozinho.

Não é uma rede social, não é um app de 100 truques e não substitui atendimento veterinário.

## 2. Stack Travada (proibido adicionar pacotes sem aprovação explícita)
- Framework: Next.js (App Router) + React + TypeScript (`strict: true`)
- Estilo: Tailwind CSS (usar apenas tokens semânticos definidos no tema global)
- Validação: Zod (inputs de formulário, payloads de webhook e respostas da IA)
- Banco e Auth: Supabase (Postgres + Auth Magic Link + Row Level Security)
- Ícones: lucide-react
- Hospedagem: Vercel
- Pagamentos externos: webhook compatível com adaptador (Kiwify / Hubla / Cartpanda)
- IA: chamada exclusivamente server-side (Route Handler ou Server Action), retorno em JSON validado por Zod

## 3. Regras de Negócio e Acessos (Entitlements)
Flags independentes e aditivas na tabela `entitlements`:
- `has_core` (Front-end — R$ 57): Onboarding + Plano de 7 dias + Rastreador de Xixi + Timer de Saída Gradual + Player de Áudios + Clicker virtual + Copiloto Pet com limite diário (ex.: 5 consultas/dia).
- `has_bump_toys` (Order Bump — R$ 27): Guia de Brinquedos Cognitivos Caseiros + Checklist de Chegada e Saída.
- `has_upsell_chef` (Upsell 1 — R$ 97): Calculadora determinística de calorias/porção + Gerador de petiscos calmantes seguros + Copiloto expandido (ex.: 20 consultas/dia).

Regras críticas de acesso:
- Um evento de compra só ativa (`true`) a flag correspondente; nunca desativa outras flags já ativas.
- Apenas eventos explícitos de `refund` ou `chargeback` desativam a flag do produto reembolsado.
- Webhook precisa ser idempotente: gravar `provider_event_id` com constraint UNIQUE em `webhook_events`. Se já existir, retornar HTTP 200 sem duplicar ação nem reenviar link de acesso.
- Primeiro acesso via Magic Link do Supabase (sem exigir criação de senha).

## 4. Regras Determinísticas (100% TypeScript puro em `src/lib/rules/`, SEM IA)
1. **Timer de Saída Gradual (`exitTimer.ts`):**
   - Entrada: `targetSeconds` atual + `reaction` (`calm` | `restless` | `barked`).
   - `calm`: próximo alvo aumenta ~20% (arredondado para múltiplo de 5s, incremento mínimo de +10s).
   - `restless`: mantém o mesmo `targetSeconds` na próxima sessão.
   - `barked`: reduz o alvo em ~30% (mínimo de 10s).
2. **Rastreador de Xixi (`pottyStats.ts`):**
   - Registra `status` (`hit` | `miss`), `occurredAt` e faixa do dia (`manha`, `tarde`, `noite`, `madrugada`).
   - Calcula taxa de acerto dos últimos 7 dias e aponta as 2 faixas de horário com mais erros.
3. **Calculadora Nutricional Chef Pet (`nutrition.ts`):**
   - Fórmula fixa: `RER = 70 * (weightKg ^ 0.75)`.
   - Multiplica por fator fixo conforme estágio/condição (ex.: filhote, adulto inteiro, adulto castrado, sênior/baixa atividade).
   - A LLM nunca calcula calorias nem gramas.
4. **Blacklist Fixa de Alimentos Tóxicos (`toxicFoods.ts`):**
   - Bloqueia na entrada e na saída qualquer receita contendo: uva, uva-passa, chocolate, cacau, cebola, alho, alho-poró, xilitol, macadâmia, caroço/polpa concentrada de abacate, café, álcool, massa crua com fermento, ossos cozidos.

## 5. Regras de IA (Plano de 7 Dias e Copiloto Pet)
- Proibido chat livre infinito no MVP. O Copiloto opera com botões rápidos de urgência + campo curto opcional (máximo 200 caracteres).
- Toda resposta da LLM deve respeitar schema Zod. Em erro de parsing: 1 retry automático; falhando novamente, devolver resposta fallback segura salva em código.
- Registrar toda chamada em `ai_usage_logs` e aplicar rate limit diário por usuário antes de acionar a API.
- **Trava Veterinária (rodar antes da LLM):** regex/lista de palavras-chave para vômito, sangue, diarreia persistente, convulsão, falta de ar, febre, apatia extrema, dor aguda ou ingestão de produto tóxico/remédio humano. Se detectar, não chamar a LLM e retornar aviso direto orientando atendimento veterinário imediato.

## 6. Regras de Banco e Segurança (Supabase)
Tabelas do MVP:
- `profiles` (id = auth.users.id, email, full_name, phone, created_at)
- `entitlements` (user_id UNIQUE, has_core, has_bump_toys, has_upsell_chef, updated_at)
- `dogs` (id, user_id, name, size, age_stage, main_issue, hours_alone, created_at)
- `daily_plans` (id, user_id, dog_id, day_number 1..7, tasks jsonb, completed_task_ids jsonb, created_at)
- `potty_logs` (id, user_id, dog_id, status, period, note, occurred_at)
- `exit_timer_sessions` (id, user_id, dog_id, target_seconds, actual_seconds, reaction, next_recommended_seconds, created_at)
- `webhook_events` (id, provider, provider_event_id UNIQUE, event_type, product_sku, payload jsonb, processed_at)
- `ai_usage_logs` (id, user_id, feature, tokens_in, tokens_out, created_at)

Segurança:
- RLS ativo em todas as tabelas de usuário (`auth.uid() = user_id`).
- `webhook_events` acessível somente via `service_role` no backend.
- `SUPABASE_SERVICE_ROLE_KEY` e chaves de API de IA nunca podem ser importadas em componentes client-side nem usar prefixo `NEXT_PUBLIC_`.

## 7. Fluxo e UI/UX (Mobile-First)
- Layout principal centralizado simulando viewport mobile no desktop (`max-w-[480px] mx-auto min-h-dvh`).
- Alvos de toque mínimos de 44px; navegação inferior fixa no app autenticado com 4 abas: `Hoje`, `Timer`, `Áudios`, `Copiloto` (+ atalho de Perfil / Chef Pet no topo).
- Paleta acolhedora e clara (fundo off-white, superfície branca, primária verde-sálvia ou azul-petróleo escuro, alerta âmbar suave, erro coral discreto). Proibido cores aleatórias fora dos tokens.
- Quiz público (`/quiz`): sem login, salva progresso em `localStorage`, pede o nome do cão logo no início e personaliza textos com ele. Proibido inventar números falsos de clientes ou contadores regressivos falsos.

## 8. Limites e Proibições para o Agente de IA
- Não alterar arquivos fora do escopo solicitado no prompt atual.
- Não refatorar código que já esteja funcionando sem pedido explícito.
- Não criar mocks falsos em rotas de produção (mocks apenas em scripts de seed).
- Não implementar geração ou edição de imagem por IA no MVP.
- Ao concluir qualquer tarefa, rodar `npx tsc --noEmit` (e `npm run build` quando houver novas rotas) e listar apenas os arquivos criados ou alterados.
