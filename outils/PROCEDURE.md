# Procédure de montage — à suivre telle quelle (économie de tokens)

Ne pas relire la doc de video-use ni explorer les dossiers : tout est ici.
Lire seulement `style-montage.md` (socle + marque) et le style demandé dans `styles/` (`principal` par défaut).

## 1. Préparer (1 commande)
`python3 outils/monter.py prep <fichier dans a-monter/> <slug>` (slug en kebab-case, ex. `trois-astuces`)
→ range la vidéo dans `videos/<date>-<slug>/`, transcrit (Whisper local), affiche la transcription compacte et les plages de parole, écrit `travail/edl.json`.

## 2. Décider les coupes (édition de edl.json, pas de nouvelle analyse)
- Garder les plages de parole utiles, retirer apartés, faux départs et prises ratées (garder la dernière prise complète).
- Nommer les segments par rôle (HOOK, ETAPE1, RESULTAT, CTA…). Une fin peut être allongée de 0,3 à 0,6 s pour laisser respirer une animation.
- Regard (facultatif mais recommandé) : `outils/video-use/.venv/bin/python -I outils/regard.py <rush> a-b ...` donne l'instant où la tête bouge après chaque phrase ; sortir avant tout décrochage du regard.
- `fixes` / `merges` / `drop` pour corriger les mots (noms propres, marques). Si besoin, un petit script `travail/corrige_mots.py` relancé après `cut`.
- Fin : option `"hold": 2.0` sur le dernier segment (image figée + zoom lent via un PUNCH).
- LUT : `"lut": null` par défaut ; mettre le nom d'un fichier .cube de `luts/` pour un look couleur.
- **Montrer la proposition à l'utilisateur avant de couper** : passages gardés + texte de l'accroche. Poser les questions bloquantes en une seule fois (chiffres absents, noms douteux).

## 3. Couper (1 commande)
`python3 outils/monter.py cut <slug>` → voix débruitée et normalisée, LUT éventuelle, fondus, `base.mp4`, `timeline.json`, copiés dans le studio. Affiche les mots avec leurs temps montés : c'est la seule donnée nécessaire pour caler l'habillage.

## 4. Habiller (1 fichier)
- Copier `outils/studio-remotion/src/videos/modele/Video.tsx` vers `src/videos/<slug>/Video.tsx` et remplacer `SLUG`.
- Adapter : `T` (repères), `PUNCHES`, `SIZES` (groupes de 2-3 mots par le sens, somme = nombre de mots), `KEYWORDS`, `CUES`, titres, appel à l'action.
- Réutiliser `src/lib` (TitleBox, StepHeader, Chip, Card, ProgressRing, ToggleCard, WeekCalendar, WordMarquee, CommentCTA, Captions, Sounds, Flash, VideoLayer + SplitBackdrop pour l'écran partagé…). N'écrire du neuf que pour ce qui n'existe pas, puis l'ajouter à `src/lib` s'il est réutilisable.
- Déclarer la vidéo dans `src/Root.tsx` (import + VIDEOS).
- Vérifier la mise en page avec 2-3 images fixes réduites seulement si un bloc est nouveau :
  `npx remotion still src/index.ts <slug> out/s.png --frame=N --scale=0.35`

## 5. Rendre + contrôler (1 commande)
`python3 outils/monter.py render <slug>` → export versionné dans `videos/<...>/export/`, son à -14 LUFS mesuré, planche `travail/controle.jpg` (une seule image à regarder).
Corriger si besoin (3 passes maximum), puis donner à l'utilisateur : chemin de l'export, durée, LUFS, points à vérifier à l'écoute.

## Règles d'économie
- Transcription : lire la sortie compacte de prep/cut, jamais le JSON brut.
- Images : une planche, en petite taille ; pas d'images une par une.
- Ne pas relire un fichier qu'on vient d'écrire ; éditer par petites modifications.
