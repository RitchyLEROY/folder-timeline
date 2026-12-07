# folder-timeline

Composant Quartz v5 : frise chronologique verticale sur les pages de dossier.

## Installation

Depuis la racine de votre projet Quartz, avec ce dossier placé à côté ou dedans
(ici `./folder-timeline`) :

    npx quartz plugin add ./folder-timeline

Vérifiez ensuite dans `quartz.config.yaml` que l'entrée contient bien :

    - source: <ce que la commande a écrit>
      enabled: true
      layout:
        position: beforeBody
        priority: 50

## Frontmatter des notes

    annee: 1737                    # année unique (négatif accepté : -300)
    annee_debut: 1849              # plage
    annee_fin: 2013
    annee_fin: aujourd'hui         # plage ouverte
    description: texte court       # affiché sous le titre

Replis : `year`, puis l'année de `date`. Les notes sans année vont dans « Sans date ».
La frise ne s'affiche que sur les pages de dossier ayant au moins une note datée.

## Modifier le code

    npm install
    npm run build      # régénère dist/
