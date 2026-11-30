# Integração nos hosts

1. Publicar artefatos versionados após testes e confirmação do aviso MIT nos pacotes.
2. Adicionar dependências via registry com lockfile; não importar
   `../../lopflow-web/src/app/...` entre repositórios.
3. Referenciar tokens no CSS global e aplicar overrides locais.
4. Substituir componentes de forma incremental, mantendo seletor antigo
   até migrar seus consumidores e testes. Não remover código em massa.
5. Remover o catálogo legado `lopflow-web/packages/lop-ui` apenas após
   releases e migração funcional; antes disso apontar docs para este repo.
6. Testar `npm test && npm run build` em cada host e pelo menos um teste
   de consumo Angular 21 e Angular 22. Validar bundles, DOM e foco.
7. IAM/JWK, permissões e tenant permanecem nos serviços do host/API.

### Mapeamento

- LopFlow Angular 22: substituir gradualmente skeleton/tabela/pager
  e filtros já implementados.
- LopManager Angular 22: adaptar command palette e skeleton mantendo
  filtros locais de navegação e dark theme.
- LiviaAgent Angular Elements 22: usar tokens e estados; bridge BYOK/SSE
  continua na aplicação, não na biblioteca.
- LopKanban Angular Elements 22: reutilizar estados visuais; drag-and-drop
  e regras WIP continuam específicos do CRM.
- LiviaCare Angular 21: tokens imediatamente compatíveis; componentes
  APF Angular 21 devem ser verificados em um build do próprio host.

O host ainda deve executar auditorias com dados/sessões de teste.

Antes de publicar ou migrar os hosts, usar npm run compat e confirmar instalação via registry. GitHub Packages pode exigir token de instalação e permissão explícita para repositórios consumidores.

### Menu hierárquico (padrão)

Importar `LopMenuComponent` e usar `<lopui-menu [groups]="groups" [activeId]="page" (selected)="navigate($event)"/>`. Os grupos contêm `id`, `label` e `items` (`id`, `label`, `disabled` opcional). A lista deve ser previamente autorizada pelo host. Menu Aim já está ativo, sem configuração.

Para adaptar um flyout existente, importar `LopMenuAimDirective`, usar `[lopuiMenuAim]="openGroup" (lopuiMenuAimChange)="openGroup = $event"` no contêiner de triggers e painéis; cada botão de grupo deve possuir `data-lop-menu-group` e `aria-controls` referenciando um painel descendente com ID único. O host controla clique, Escape, foco, fechamento e posicionamento. Não usar a diretiva em menus planos ou accordions inline. No LopFlow, substituir o algoritmo e listeners locais após instalação da versão publicada, mantendo a árvore RBAC existente.
