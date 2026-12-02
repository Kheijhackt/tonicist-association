---
kind: external_dependency
name: Qoder AI assistant integration
slug: qoder
category: external_dependency
category_hints:
    - framework_behavior
scope:
    - '**'
source_files:
    - .github/copilot-instructions.md
---

The repo ships `.github/copilot-instructions.md`, which is the Qoder/Copilot instruction file used by the IDE's Repo Wiki / Knowledge Cards feature to generate project knowledge for this workspace. It is not a runtime dependency — it only affects how the AI assistant reads the codebase.