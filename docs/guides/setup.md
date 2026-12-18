# Setup

Run the project locally.

1. Install Node.js and npm. TODO: required Node version (not pinned in the repo; no `.nvmrc` or `engines` field).
2. Go to the app folder: `cd web`.
3. Install dependencies: `npm install`.
4. Start the dev server: `npm run dev`. It runs on http://localhost:3000 (`package.json`).
5. Open http://localhost:3000 for the sound library and http://localhost:3000/docs for the docs page. Headphones help for 3D sound.

No environment variables or secrets are needed.

## Staff demo

From the repository root, open a separate terminal and run the following commands.

```powershell
Set-Location admin
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3001. Run the public site alongside it on port 3000 for original MP3 previews. The admin works with labeled sample audio on its own. Use the role selector in development, or the account menu to simulate failures and empty states. To restore the original records, select Owner and choose Reset demo. See [admin data flow](../architecture/admin.md).

## Premium previews (only with the private `sounds-premium/` folder)

After a premium recipe changes, render the previews again and commit the output (`web/public/previews/`, `web/src/lib/premium.json`):

1. Once: `npx playwright install chromium` (inside `web/`).
2. `npm run render:previews`. It takes about 5 minutes for 2,700 sounds.

## AI agent skills

This project uses global skills. They are not copied into the repo.

The kit installer can install or update the primary skills (Superpowers, Ponytail, Caveman) for you. It asks first (default No). To skip the question: `--skills yes|no`.

- Plugins (Superpowers, Ponytail, Caveman, mattpocock-skills, unslop-ui): Claude Code offers to install them when you open the project. They are listed in `.claude/settings.json`.
- Install these skills by hand (needs Node.js). Pick Claude Code as the target when asked:
  ```bash
  npx skills add JuliusBrussee/caveman                    # caveman, caveman-commit, caveman-review and more
  npx skills add pbakaus/impeccable                       # impeccable
  npx skills add nextlevelbuilder/ui-ux-pro-max-skill     # ui-ux-pro-max
  npx skills add Leonxlnx/taste-skill                     # design-taste-frontend (pick it from the list)
  ```
- `unslop-ui` also needs the `pstack` plugin. Install it separately if you use `/unslop-ui`.

Check with `/skills` in Claude Code.


## Graphify (optional): a knowledge graph of the code

Graphify turns the codebase into a graph the AI can query. It then asks the graph instead of reading many files, which saves tokens on big projects. The rule `graphify.md` tells the AI how to use it, and does nothing until a graph exists. The kit installer offers both steps below and asks first (default No). This is the manual way.

```bash
uv tool install graphifyy        # or: pip install graphifyy   (the package name has two y)
graphify install                 # adds the graphify skill to your agent
```

- Build the graph once: `graphify update .` reads your code and needs no AI, so it costs no tokens. To add docs, papers or images, run `/graphify .` in Claude Code, or install the skill for another agent with `graphify install --platform <name>` (for example `codex`).
- Keep it current: run `graphify update .` after code changes, or `graphify hook install` to do it after every commit.
- Open `graphify-out/graph.html` in a browser for graphify's own interactive map of the code. graphify writes it on every update. The kit does not restyle it or add a second view.
- `graphify-out/` holds the graph, a report and the HTML view. Commit it to share the graph with your team, or add it to `.gitignore` to keep it local.