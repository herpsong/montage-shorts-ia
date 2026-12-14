# Socle de montage — shorts

Règles communes à toutes les vidéos, quel que soit le style.
Le style d'habillage se choisit dans `styles/` (`styles/principal.md` par défaut).
« Monte la vidéo » = ce socle + `styles/principal.md`. Procédure technique : `outils/PROCEDURE.md`.

## Ma marque (rempli à l'installation, voir INSTALL.md)
- Activité et cible :
- Nom ou logo à l'écran :
- Couleur d'encre (textes, contours) :
- Couleur d'accent (mots-clés, pastilles) :
- Couleur de fond clair :
- Police des titres et sous-titres :
- Police du texte courant :
- Ton des accroches :
- Appel à l'action habituel :
- Durée cible :

## Format
- Reel 9:16, 1080x1920, 30 fps, MP4 H.264, son AAC.

## Dérushage
- Blancs > 0,4 s coupés ; hésitations, « euh », faux départs et apartés hors sujet supprimés.
- Phrase répétée : garder la dernière prise complète.
- Coupes calées sur l'énergie audio (silencedetect -35 dB) plutôt que sur Whisper, qui démarre trop tôt après les longs blancs ; padding 30 à 200 ms ; jamais au milieu d'un mot.
- Fondu audio 30 ms à chaque coupe. Léger zoom alterné d'un plan à l'autre pour masquer les jump cuts.
- Coupe sèche en ouverture : on démarre sur l'accroche, la phrase la plus forte.
- Regard caméra : chaque plan commence et finit regard dans l'objectif quand c'est possible (`outils/regard.py`).
- Corriger les mots mal transcrits (noms propres, marques) avant les sous-titres.

## Son (systématique)
- Voix : highpass 80 Hz → réduction de bruit → gate léger → de-esser → compresseur 3:1 → normalisation.
- Mix final (voix + bruitages + musique) à -14 LUFS, true peak -1,5 dBTP. Musique de fond environ -20 dB sous la voix. Niveaux mesurés et communiqués.

## Étalonnage
- Aucun par défaut. Pour un look couleur : déposer un fichier .cube dans `luts/` et l'indiquer dans `edl.json` (`"lut"`).

## Sous-titres
- 2 à 3 mots par écran, calés au mot près, découpés par le sens.
- Blanc avec contour encre ; mot-clé sur pastille couleur d'accent, un par groupe au maximum.
- Zone sûre : entre 20 % et 70 % de la hauteur, hors interface Instagram et TikTok (bas 20 %, colonne droite).

## Dynamisme et fin
- Léger zoom (punch-in) toutes les 5 à 8 secondes.
- Appel à l'action à l'écran sur les 2 dernières secondes.

## Contenu à l'écran
- Aucun texte ni chiffre qui ne soit pas dans la transcription ou la demande (pas de prix inventé).
- Marques tierces : nom écrit et aplat à leur couleur, pas de logo reproduit, sauf fichier fourni par l'utilisateur.

## Corrections validées
(alimenté après chaque montage, avec l'accord de l'utilisateur)
