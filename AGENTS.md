<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## NeuroPlan architecture
- Keep business logic in pure, documented modules under `src/lib/neuroplan`; route components consume them so the algorithms are independently testable.
- Keep shared browser state in NeuroProvider and versioned validated storage; separate personal and fictional workspaces to prevent demo contamination.
- Use TanStack file routes with unique leaf metadata and the shared Shell; do not add another routing framework.
- Keep colors and visual roles in global semantic CSS tokens; use the existing Button and Radix dialogs for accessible interactions.
