# Rushly

Application de gestion du service en restauration : tâches et checklists, incidents, passation, hygiène HACCP,
pointage, heures, congés, extras.

- `index.html` : présentation (GitHub Pages)
- `demo/` : démo autonome, générée par `npm run build` (tout tourne dans le navigateur)
- `app/` : le code de l'application
  - `server/rushly.js` : base de données, règles et API (reconstruit depuis la version compilée, d'où les noms courts)
  - `server/features.js` : rythme des checklists, points et classement, heures sup, congés
  - `client/app.js`, `client/features.js` : l'application (Preact)
  - `php/` : version PHP + MySQL pour l'hébergement mutualisé OVH, guide pas à pas dans `php/GUIDE-OVH.md`
  - `DEPLOIEMENT.md` : mise en ligne sur un VPS OVHcloud

```bash
cd app && npm install
```

```bash
npm run seed && npm run dev
```

Puis http://localhost:3000/?as=%2B33600000002 (manager de démo ; `…03` employé, `…01` propriétaire).

```bash
npm test
```
