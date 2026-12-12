---
name: propose-change
description: Writes an OpenSpec change, then stops. Use for a new feature
  or a change of visible behaviour.
argument-hint: [request]
disable-model-invocation: true
allowed-tools: Bash(openspec *)
---

# Propose a change

Turn the request in `$ARGUMENTS` into an OpenSpec change.
Only write the files, then stop.

1. Read the routes in `.claude/rules/feature-workflow.md`.
   For a refactoring or a text fix, say so and stop.
2. Make a short kebab-case name from `$ARGUMENTS`.
   If the user gave a name, use it.
3. Run `openspec new change <name>`.
4. For each artifact, in this order: proposal, specs, design, tasks:
   1. Run `openspec instructions <artifact> --change <name>`.
   2. Write the file it describes. Follow every rule it prints.
      The rules come from `openspec/config.yaml`, so the tasks
      follow `rules.tasks`.
5. Run `openspec validate <name> --strict` and fix every error.
6. Stop and show the name, the files and the validate output.
   Never apply the change. The user reviews it first.
