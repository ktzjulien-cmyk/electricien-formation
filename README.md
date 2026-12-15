# Électricien : la formation

Application web (PWA) pour apprendre le métier d'électricien : tronc commun, bâtiment, industriel et énergies nouvelles.
Elle s'installe sur téléphone et ordinateur et fonctionne hors ligne.

## Ajouter un chapitre

1. Créer `data/chapitres/<ID>.json` (modèle : `data/chapitres/T1.json`) avec le cours et le quiz.
2. Mettre `"dispo": true` sur ce chapitre dans `data/chapitres.json`.
3. Changer `VERSION` dans `sw.js` pour que les appareils récupèrent la mise à jour.

Les activités interactives (schémas à câbler, curseurs…) sont dans `activites.js`.
