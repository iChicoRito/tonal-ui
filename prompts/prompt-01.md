![](orca-paste-1796955442764-02d57dc5-1e27-4d40-a7ee-269cab1719d0.png)Objective: Sound Library Landing Page with Glaze UI and Glow Effect

## Goal:

Extract a Claude artifact and migrate its shadcn-style UI to the Glaze UI template to improve the sounds landing page. Incorporate a click-triggered glow light effect inspired by a reference sound library, adapted to use a Glaze orb and a bottom mini player with a code preview modal before copying.

## Constraints:

- Use only Glaze UI components; do not create custom components except for the glow effect design.
- Do not add custom CSS for now.
- Adapt the visual design to use the Glaze orb instead of copying the reference layout verbatim.

## Context:

- Source Claude artifact: `[[https://claude.ai/artifact/89oBtC4MLZeLvDybDmGfLF](https://claude.ai/artifact/89oBtC4MLZeLvDybDmGfLF)](https://claude.ai/artifact/89oBtC4MLZeLvDybDmGfLF](https://claude.ai/artifact/89oBtC4MLZeLvDybDmGfLF))` (currently styled like shadcn).
- Local Glaze UI template path: `D:\Personal Files\Projects\WebApps\glazeui-template`.
- Reference site for sound display and glow effect: `[[https://sounds.cuedesign.space/](https://sounds.cuedesign.space/)](https://sounds.cuedesign.space/](https://sounds.cuedesign.space/))` and the attached screenshot showing glowing sound cards and a bottom mini player with a "Copy code" action.

## Tasks:

- Extract the Claude artifact from the provided URL.
- Inspect `[[https://sounds.cuedesign.space/](https://sounds.cuedesign.space/)](https://sounds.cuedesign.space/](https://sounds.cuedesign.space/))` using Playwright to understand how the sound cards and click-triggered glow light effect are implemented.
- Install and use components from `D:\Personal Files\Projects\WebApps\glazeui-template` to rebuild and improve the sounds landing page.
- Implement the glow effect design triggered when a sound is clicked, using the Glaze orb.
- Add a bottom mini player that displays the code in a modal prior to copying.