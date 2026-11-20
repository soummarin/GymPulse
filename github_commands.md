# 🚀 Stratégie "Green Squares" - PHASE 2 (Finalisation)

Puisque tu as terminé la première phase, voici la suite pour "distiller" le reste des fichiers (UI components, images, tests, et config) sur GitHub.

---

## 📅 JOUR 8 : Composants UI (Partie 1/3)
Aujourd'hui, on ajoute les composants d'interaction. Copie-colle chaque bloc un par un :

```bash
git add src/components/ui/accordion.tsx src/components/ui/alert-dialog.tsx src/components/ui/alert.tsx
git commit -m "feat: add accordion, alert-dialog and alert ui components"

git add src/components/ui/aspect-ratio.tsx src/components/ui/breadcrumb.tsx src/components/ui/carousel.tsx
git commit -m "feat: implement aspect-ratio, breadcrumb and carousel components"

git add src/components/ui/chart.tsx src/components/ui/checkbox.tsx src/components/ui/collapsible.tsx
git commit -m "feat: add chart, checkbox and collapsible components"

git add src/components/ui/command.tsx src/components/ui/context-menu.tsx src/components/ui/drawer.tsx
git commit -m "feat: setup command, context-menu and drawer components"

git add src/components/ui/dropdown-menu.tsx src/components/ui/form.tsx src/components/ui/hover-card.tsx
git commit -m "feat: implement dropdown-menu, form and hover-card components"

git add src/components/ui/input-otp.tsx src/components/ui/label.tsx src/components/ui/menubar.tsx
git commit -m "feat: add input-otp, label and menubar components"
```
*(Push : `git push origin main`)*

---

## 📅 JOUR 9 : Composants UI (Partie 2/3)
On continue avec les composants de navigation et d'affichage.

```bash
git add src/components/ui/navigation-menu.tsx src/components/ui/pagination.tsx src/components/ui/popover.tsx
git commit -m "feat: setup navigation-menu, pagination and popover components"

git add src/components/ui/progress.tsx src/components/ui/radio-group.tsx src/components/ui/resizable.tsx
git commit -m "feat: add progress, radio-group and resizable components"

git add src/components/ui/scroll-area.tsx src/components/ui/select.tsx src/components/ui/separator.tsx
git commit -m "feat: implement scroll-area, select and separator components"

git add src/components/ui/sheet.tsx src/components/ui/sidebar.tsx src/components/ui/skeleton.tsx
git commit -m "feat: add sheet, sidebar and skeleton components"

git add src/components/ui/slider.tsx src/components/ui/sonner.tsx src/components/ui/switch.tsx
git commit -m "feat: setup slider, sonner and switch components"

git add src/components/ui/tabs.tsx src/components/ui/textarea.tsx src/components/ui/toggle-group.tsx
git commit -m "feat: add tabs, textarea and toggle-group components"
```
*(Push : `git push origin main`)*

---

## 📅 JOUR 10 : UI Finale, Hooks & Assets
On termine l'interface et on ajoute les images.

```bash
git add src/components/ui/toggle.tsx src/components/ui/tooltip.tsx
git commit -m "feat: add final toggle and tooltip ui components"

git add src/hooks/use-mobile.tsx src/hooks/useNotifications.ts
git commit -m "feat: implement mobile detection and notification hooks"

git add src/pages/Notifications.tsx
git commit -m "feat: build notification center page"

git add src/images/gym-bg.jpg src/images/logo.jpg
git commit -m "asset: add background and logo images"
```
*(Push : `git push origin main`)*

---

## 📅 JOUR 11 : Backend Supabase & Tests
On ajoute la structure de données et les tests.

```bash
git add supabase/config.toml supabase/schema.sql
git commit -m "chore: setup supabase configuration and database schema"

git add src/test/example.test.ts src/test/setup.ts
git commit -m "test: initialize unit testing structure"

git add vitest.config.ts
git commit -m "chore: configure vitest for component testing"
```
*(Push : `git push origin main`)*

---

## 📅 JOUR 12 : Configuration & README
Dernière étape pour un repo propre !

```bash
git add .gitignore README.md
git commit -m "chore: add project documentation and ignore rules"

git add playwright.config.ts playwright-fixture.ts
git commit -m "chore: configure playwright for e2e testing"

git add bun.lock bun.lockb
git commit -m "chore: add bun lockfiles for dependency parity"

git add github_commands.md
git commit -m "docs: add guide for github commit strategy"
```
*(Push FINAL : `git push origin main`)*
