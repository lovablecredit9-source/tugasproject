<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep TanStack file routes and the root GameShell; this preserves framework navigation and shared player/settings state.
- Keep game rules in src/lib/game/data.ts, quiz banks in quiz.ts, level maps in levels.ts and physics in platformer.ts (all pure and tested, incl. an autoplay solvability test); player progress persists only via src/lib/game/progress.tsx (single localStorage key) so screens never diverge.
- Use official asset pointers for all game illustrations; Android packaging materializes them after building for local access.
- Offline registration belongs only in src/lib/pwa.ts with preview guards; generate the service worker through vite-plugin-pwa.
- Prerender public content pages and flatten dist/client only for Android packaging; never replace the hosted SSR build.
- When production artifacts are unavailable, Android debug may capture already-compiled local pages with scripts/snapshot-android.mjs; label the artifact as a non-production snapshot and exclude live reload so it runs independently.
- Map island placement, level hotspots and connector paths live in src/components/game/mapLayout.ts as percentages of each uploaded island image; align controls with illustrated paths without altering access rules.
- Use responsive picture sources for uploaded home and map backgrounds; preserve the complete home scene and individual transparent island art so characters and terrain are not cropped.
- Each level runs as scenes detail → explore (canvas platformer) → quiz → result inside PlayScreen; the canvas loop runs only while the explore scene is mounted and unpaused to keep low-end phones light.
- Game sounds are synthesized with WebAudio in src/lib/game/sound.ts (no audio files); mute state lives in the progress store.
- Player avatars live in src/lib/game/avatars.ts (asset pointers + ids) and profile edits go through withProfile in data.ts; only the avatar id is stored in progress so assets can change without breaking saves.
- Group identity (members, NIM, course, lecturer) is fixed project data in src/lib/game/group.ts, never derived from the editable player profile.
- Beranda keeps the scene at its natural aspect ratio anchored to the bottom, with sky colour extending above; the "Kenali Bangun Datar" board is a transparent percentage hotspot inside the image box, so picture breakpoints and hotspot CSS must use the same media query.
- The installable Android app is the native Kotlin/Compose project in android-native/ (no WebView); the user rejected wrapper APKs, so never ship the Capacitor android/ build as the app.
- Native game rules in android-native/.../game/ are direct ports of src/lib/game; when a rule, level or quiz changes on the web, change both and update RulesTest parity values so the two versions never diverge.
- Native release signing reads android-native/keystore.properties (git-ignored); never commit the keystore or its passwords.
- Brand art comes only from the user's two uploads: the transparent wordmark (Beranda title, web and native) and the square app icon (favicon, PWA, Android launcher/adaptive/splash); regenerate sizes from those sources, never redraw or combine them.
- Source exports use tracked files only, exclude credentials/caches/build output, and materialize asset pointers into the archive's public directory with scripts/materialize-assets.mjs; this keeps clones runnable outside Lovable without changing hosted asset identity.
