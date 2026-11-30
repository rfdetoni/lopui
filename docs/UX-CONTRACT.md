# LopUI — contratos de UX

- A busca/componente de filtro somente produz eventos tipados;
  a API do host valida allowlists, paginação e autorização.
- Botões, labels, roles, tabindex e foco devem seguir o HTML semântico.
- Formulários preservam valores quando um painel é recolhido ou a API falha.
- As respostas de escrita só geram sucesso após confirmação backend.
- CommandPalette só recebe destinos previamente autorizados do host.
- Ctrl+K vem desabilitado por padrão para evitar conflito entre MFEs.
- No logout/troca de tenant, o host cancela requests e limpa adaptadores.
- A biblioteca não define rotas, API URLs, idioma, chaves ou credenciais.

## Menus hierárquicos

- `LopMenuComponent` é o componente padrão para menus com grupos concorrentes; `LopMenuAimDirective` é a adaptação padrão para menus personalizados. Não duplicar o algoritmo no host.
- Abrir o primeiro grupo por clique/teclado; quando aberto, trocar por mouse sem atraso fora da trajetória. Triângulo até a borda real do submenu, limite total 300 ms e parada 100 ms. Somente mouse fino em desktop e painéis adjacentes. Clique, toque, Tab e Enter/Espaço não esperam. Foco dentro do painel cancela a previsão; Escape e clique externo fecham.
- Menus planos, CommandPalette e AreaSidenav não têm concorrência lateral e não usam previsão. O host filtra destinos antes de fornecer os dados; a biblioteca apenas emite o ID selecionado.
