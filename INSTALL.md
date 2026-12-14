# Installation (instructions pour Claude Code)

Explique chaque étape en 1 ou 2 phrases simples avant de la lancer. L'utilisateur n'est pas développeur.

**Compatibilité** : Mac avec puce Apple (M1, M2, M3, M4…). La transcription utilise mlx-whisper, qui ne tourne que sur ces Mac. Si l'utilisateur est sur Windows, Linux ou un Mac Intel, dis-le-lui et remplace `outils/video-use/helpers/whisper_backend.py` par une version faster-whisper qui renvoie le même format.

## 1. Vérifier
Vérifie la présence de : Homebrew, Python 3.10+, Node.js 18+, FFmpeg, git, uv.
Donne la liste de ce qui manque et **attends que l'utilisateur dise OK** avant d'installer.
Si tout est déjà installé (y compris `outils/video-use/.venv` et `outils/studio-remotion/node_modules`), dis-le et passe directement à l'étape 3.
Si Homebrew manque : donne la commande officielle ; l'utilisateur la lance lui-même dans un autre onglet du Terminal (elle demande son mot de passe).

## 2. Installer, un outil à la fois (et vérifier chacun)
1. Outils système : `brew install ffmpeg node uv` (seulement ceux qui manquent).
2. Transcription (Video Use + Whisper local) :
   `cd outils/video-use && uv venv --python 3.12 && uv pip install -e . mlx-whisper`
   Test : transcrire 5 s d'audio. Au premier lancement, le modèle Whisper (environ 1,5 Go) se télécharge : préviens l'utilisateur.
3. Skill Video Use pour Claude Code (facultatif) : `mkdir -p ~/.claude/skills && ln -sfn "$PWD/outils/video-use" ~/.claude/skills/video-use`
4. Studio d'animation Remotion : `cd outils/studio-remotion && npm install`
   Test : `npx remotion versions`.

S'il y a une erreur, corrige-la avant de passer à la suite.

## 3. Régler le style (questionnaire obligatoire, ne jamais le sauter)
Annonce : « Je vais te poser 8 questions pour régler ton style. »
Pose ces questions **une par une** : une seule question par message, puis attends la réponse. Ne réponds jamais à la place de l'utilisateur. S'il dit qu'il ne sait pas, propose une valeur simple par défaut et attends qu'il la valide.
1. Ton activité et ta cible ?
2. Ton nom ou ton logo doit-il apparaître à l'écran ? (logo à déposer dans `references/`)
3. Tes couleurs : encre (textes), accent (mots-clés), fond clair ? (codes couleur ou description)
4. Tes polices ? (par défaut : Geist pour les titres, Inter pour le texte)
5. Le ton de tes accroches ? (choc, question, chiffre, bénéfice…)
6. Ton appel à l'action habituel ? (ex. « Commente INFO », « Abonne-toi »)
7. La durée cible de tes shorts ? (par défaut : 20 à 35 s)
8. L'esprit visuel voulu ? (pro et vivant, minimaliste, fun et coloré…) As-tu 1 à 3 vidéos d'inspiration ? (à déposer dans `references/`)

Puis :
- Remplis la section « Ma marque » de `style-montage.md`.
- Remplis « Esprit » et « Inspirations » de `styles/principal.md`.
- Mets les couleurs dans `outils/studio-remotion/src/lib/theme.ts` (INK = encre, BLUE = accent, BG = fond, BLUE_SOFT = version très claire de l'accent) et, si besoin, les polices (Google Fonts via `@remotion/google-fonts`).
- Mets le mot d'appel à l'action par défaut dans `CTA_WORD` de `src/videos/modele/Video.tsx`.

## 4. Test complet
Demande à l'utilisateur de déposer dans `a-monter/` une vidéo de 30 à 90 secondes où il parle face caméra. Monte-la de A à Z en suivant `outils/PROCEDURE.md` et montre le résultat.
Une fois validée, note son chemin dans « Référence validée » de `styles/principal.md`.

## 5. Mini-guide final
Donne un guide de 10 lignes maximum : où déposer les vidéos, quoi écrire pour lancer un montage, et 3 exemples de demandes à copier-coller.
