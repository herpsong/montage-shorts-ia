# Montage Shorts IA

Monte automatiquement tes vidéos courtes (Reels Instagram, TikTok, YouTube Shorts) avec Claude Code :
dérushage, sous-titres animés mot par mot, titres d'accroche, zooms, bruitages, son normalisé, appel à l'action.
Tu déposes ta vidéo brute, tu dis ce que tu veux, tu récupères une vidéo prête à publier.

**Ordinateur requis** : Mac avec puce Apple (M1 ou plus récent).

## Installation (une seule fois, environ 20 minutes)
1. Télécharge ce projet : bouton vert **Code** → **Download ZIP**, puis décompresse-le dans tes Documents.
2. Ouvre Claude Code dans ce dossier (application Claude, onglet **Code**, puis choisis le dossier).
3. Écris :
   > Installe le système en suivant INSTALL.md.
4. Claude installe les outils, puis te pose **8 questions** pour régler ton style (activité, logo, couleurs, polices, accroches, appel à l'action, durée, esprit visuel). Réponds-y une par une.

Pour changer ton style plus tard : écris « Refais mon style ».

## Utilisation
1. Dépose ta vidéo dans le dossier `a-monter`.
2. Ouvre Claude Code dans ce dossier et écris par exemple :
   > Monte la vidéo de a-monter en Reel de 30 secondes, accroche sur le prix.
3. Claude te montre son découpage, tu valides, et la vidéo finale arrive dans `videos/<date>-<nom>/export/`.

Exemples de demandes :
- « Monte la vidéo, garde seulement les 3 astuces, fin avec Commente INFO. »
- « Refais l'accroche avec un chiffre et mets plus de zooms. »
- « Raccourcis à 20 secondes et ajoute des bruitages sur chaque étape. »

## Ce qu'il y a dedans
- `outils/monter.py` : préparation, coupe et rendu en 3 commandes (FFmpeg).
- `outils/video-use/` : transcription locale avec Whisper (basé sur browser-use/video-use, licence MIT).
- `outils/studio-remotion/` : sous-titres animés, titres et animations (Remotion).
- `style-montage.md` et `styles/` : tes règles et ton style, que Claude applique à chaque montage.
