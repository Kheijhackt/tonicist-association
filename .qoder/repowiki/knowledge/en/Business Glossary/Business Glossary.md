---
kind: business_term
name: Business Glossary
category: business_term
scope:
    - '**'
---

### Toncist Association
- Definition：The organization behind this website; the README identifies it as an association founded by Acemca Lam whose official public presence is this site.
- Aliases：tonicist-association、Tonicist

### Repo Wiki
- Definition：A Qoder feature that generates structured, human-readable documentation pages about a repository; it also serves as agent context when Citation is enabled. Generated alongside Knowledge Cards from the same panel.
- Aliases：repowiki

### Knowledge Cards
- Definition：Compact, categorized knowledge units (Architecture Documents, Code Specifications, Tech Stack) extracted from a repository by Qoder and consumed as agent context during development tasks.
- Aliases：knowledge cards、knowledge

### Sync Team Knowledge
- Definition：A Repo Wiki toggle that publishes generated Wiki + Knowledge Cards to the account's Teams/Enterprise organization pool, allowing teammates to Pull from team for the same repo/branch/language.
- Aliases：team sync、team knowledge

### Auto Export
- Definition：A Repo Wiki setting that writes generated Markdown pages and Knowledge Cards into the local `.qoder/repowiki` directory after each generation or update.
- Aliases：repowiki export

### Auto Update
- Definition：A Repo Wiki setting that incrementally refreshes Wiki pages and Knowledge Cards against Git commits, regenerating only affected content instead of rebuilding everything.
- Aliases：repowiki auto-update

### Citation
- Definition：A Repo Wiki setting that lets the Qoder agent pull from the generated Wiki/Knowledge Cards as task context during development, rather than scanning source files fresh each time.
- Aliases：wiki citation

### Team
- Definition：In Qoder, a billing organization (Teams/Enterprise plan) that shares a Credits pool and admin visibility over members' usage; distinct from a code-sharing group.
- Aliases：organization、org、teams
