# TAKOUBAKOY LAB

**Digital Independence**

Laboratoire indépendant de recherche informatique,
d'intelligence artificielle, de cybersécurité défensive,
d'ingénierie logicielle et d'innovation technologique.

TAKOUBAKOY LAB développe et expérimente des technologies
destinées à renforcer la compréhension, la maîtrise
et l'indépendance des environnements numériques.

---

## Accès au laboratoire

- **Site public :** https://takoubakoy90.github.io/takoubakoy-lab/
- **Dépôt GitHub :** https://github.com/TAKOUBAKOY90/takoubakoy-lab
- **Domaine prévu :** lab.takoubakoy.com
- **Branche principale :** `main`
- **Branche de développement :** `lab-dev`

---

## Vision

Développer une indépendance numérique durable
par la connaissance, la maîtrise des technologies
et la conception de solutions fiables.

Le laboratoire privilégie la recherche appliquée,
l'expérimentation contrôlée, l'interopérabilité,
la confidentialité et la maîtrise des infrastructures.

---

## Domaines stratégiques

- Intelligence artificielle.
- Développement logiciel.
- Cybersécurité défensive.
- Systèmes et infrastructures informatiques.
- Ingénierie réseau.
- Diagnostic et performances.
- Recherche et innovation.
- Indépendance numérique.

---

## État du laboratoire

| Indicateur | État |
|---|---|
| Outils numériques publics | 2 |
| Expérimentations documentées | 6 |
| Network Inspector | v0.8.0 |
| Modules fonctionnels Network Inspector | 18 |
| Moteurs spécialisés Network Inspector | 7 |
| Scénarios automatisés Network Inspector | 153 / 153 réussis |
| Workflows de validation Network Inspector | 7 / 7 réussis |
| Formats de rapports techniques | TXT, JSON, CSV |
| Gestion avancée IPAM | Disponible |
| Sauvegarde et réimportation des projets réseau | Disponible |

Les résultats de validation correspondent à la campagne
de Network Inspector v0.8.0.

---

## Catalogue des outils numériques

### 1. System Diagnostic

Outil de diagnostic de l'environnement informatique
et de mesure des performances réseau.

#### Fonctionnalités

- Informations sur le navigateur et le système.
- Informations matérielles accessibles au navigateur.
- Identification des capacités graphiques.
- Informations WebGL.
- Résolution d'écran et densité de pixels.
- Mesures de latence HTTP.
- Mesures de débit Internet.
- Statistiques des mesures.
- Graphiques adaptatifs.
- Historique local des mesures réseau.
- Exportation d'un rapport technique.

Les informations disponibles dépendent des fonctionnalités
et des restrictions du navigateur utilisé.

Les mesures réseau génèrent des requêtes vers
le serveur du site.

#### Accès

- [Ouvrir System Diagnostic](https://takoubakoy90.github.io/takoubakoy-lab/diagnostic/)
- [Documentation technique](https://takoubakoy90.github.io/takoubakoy-lab/laboratoire/experimentations/diagnostic-systeme.html)

---

### 2. Network Inspector

**Version actuelle : 0.8.0 — Advanced IPAM**

Suite indépendante d'ingénierie réseau,
d'analyse IPv4 et IPv6, de calcul des sous-réseaux,
de planification, de visualisation et de gestion
des espaces d'adressage IP.

L'application fonctionne directement dans le navigateur,
sans serveur applicatif supplémentaire.

#### Modules fonctionnels

| Nº | Module | Fonction |
|---:|---|---|
| 01 | URL Inspector | Analyse syntaxique des URL HTTP et HTTPS |
| 02 | IP Inspector | Identification et normalisation IPv4/IPv6 |
| 03 | IPv4 Subnet Calculator | Calcul des sous-réseaux IPv4 |
| 04 | IPv6 Subnet Calculator | Calcul des blocs IPv6 |
| 05 | IP Address Converter | Conversions décimales, binaires et hexadécimales |
| 06 | IP Membership Checker | Vérification d'appartenance CIDR |
| 07 | CIDR Comparator | Comparaison et intersection de blocs CIDR |
| 08 | Subnet Divider | Subdivision et pagination des sous-réseaux |
| 09 | VLSM Planner | Planification d'adressage IPv4 |
| 10 | CIDR Aggregator | Agrégation exacte des préfixes |
| 11 | Network Visualizer | Cartographie et arborescence CIDR |
| 12 | URL Encoder / Decoder | Encodage et décodage de composants d'URL |
| 13 | IP Range Analyzer | Analyse des plages d'adresses IP |
| 14 | Range to CIDR | Conversion exacte des plages en blocs CIDR |
| 15 | CIDR Exclusion | Soustraction de blocs d'adresses |
| 16 | Network Conflict Analyzer | Analyse des conflits entre allocations déclarées |
| 17 | Address Space Manager | Gestion des espaces d'adressage |
| 18 | Network Project Manager | Création, sauvegarde et réimportation de projets réseau |

Network Exporter constitue un service transversal
d'exportation et non un module fonctionnel supplémentaire.

---

## Network Inspector — Advanced IPAM

Advanced IPAM a été introduit dans la version 0.8.0.

IPAM signifie **IP Address Management** :
gestion des adresses IP.

Cette extension rassemble six modules complémentaires
consacrés aux espaces d'adressage IPv4 et IPv6.

### IP Range Analyzer

- Analyse d'une plage d'adresses.
- Calcul de la première et de la dernière adresse.
- Calcul exact de la capacité.
- Identification du plus petit bloc CIDR couvrant la plage.
- Calcul des adresses supplémentaires du bloc couvrant.

### Range to CIDR

- Conversion d'une plage IPv4 ou IPv6 en préfixes CIDR.
- Couverture exacte de l'ensemble des adresses.
- Préservation des limites de la plage.
- Absence d'adresses supplémentaires.
- Pagination des résultats.

### CIDR Exclusion

- Soustraction de blocs IPv4 et IPv6.
- Exclusion de plusieurs allocations d'un bloc parent.
- Calcul des capacités restantes.
- Représentation exacte des espaces non exclus.
- Pagination des résultats.

### Network Conflict Analyzer

- Analyse des allocations déclarées.
- Identification des doublons.
- Identification des relations d'inclusion.
- Détection des familles IP incompatibles.
- Détection des blocs extérieurs au réseau parent.
- Analyse de la cohérence mathématique du plan.

### Address Space Manager

- Calcul de l'union des allocations.
- Calcul des capacités allouées sans double comptage.
- Identification des espaces libres.
- Décomposition des espaces libres en blocs CIDR.
- Calcul des taux d'utilisation.
- Suggestion d'un bloc libre correctement aligné.
- Prise en charge d'IPv4 et d'IPv6.

Les suggestions ne réalisent aucune réservation
automatique sur un réseau réel.

### Network Project Manager

- Création et modification de projets réseau.
- Nom et description des projets.
- Définition du bloc parent.
- Gestion des allocations CIDR.
- Validation de la structure des projets.
- Analyse de la cohérence des plans d'adressage.
- Sauvegarde locale JSON.
- Réimportation des projets.
- Rejet des fichiers incompatibles ou invalides.
- Conservation du projet actif après un import refusé.

Un projet structurellement valide peut être sauvegardé
comme document de travail même lorsqu'il contient
des conflits d'adressage à résoudre.

La sauvegarde d'un projet ne constitue pas sa validation
opérationnelle.

---

## Architecture de Network Inspector

L'application repose sur une architecture modulaire
séparant les moteurs de calcul,
le contrôleur applicatif et les interfaces utilisateur.

### Moteurs spécialisés

| Moteur | Version | Responsabilité |
|---|---|---|
| Subnet Analyzer | 1.0.0 | Appartenance et comparaison CIDR |
| Network Planner | 1.0.0 | Subdivision, VLSM et agrégation |
| Network Visualizer | 1.0.0 | Cartographie et arborescence réseau |
| Network Exporter | 1.0.0 | Production des rapports structurés |
| Network IPAM | 1.0.0 | Plages, exclusions et conflits CIDR |
| Network Address Space | 1.0.0 | Gestion des espaces alloués et libres |
| Network Project Manager | 1.0.0 | Validation et sauvegarde des projets |

### Contrôleurs

- `network-inspector.js` — version 0.8.0.
- `network-visualizer-ui.js` — version 1.0.0.
- `network-exporter-ui.js` — version 1.0.0.
- `network-ipam-ui.js` — version 1.0.0.

### Organisation des composants

```text
NETWORK INSPECTOR 0.8.0
    |
    +-- Interface HTML
    |
    +-- Design System CSS
    |
    +-- Contrôleur Network Inspector
    |
    +-- Subnet Analyzer
    |
    +-- Network Planner
    |
    +-- Network Visualizer
    |     +-- Network Visualizer UI
    |
    +-- Network Exporter
    |     +-- Network Exporter UI
    |
    +-- Advanced IPAM
    |     +-- Network IPAM
    |     +-- Network Address Space
    |     +-- Network Project Manager
    |     +-- Advanced IPAM UI
    |
    +-- Infrastructure de validation
          +-- GitHub Actions
          +-- Node.js
          +-- Playwright
          +-- Chromium
```

### Technologies utilisées

- HTML5.
- CSS.
- JavaScript natif.
- URL API.
- URLSearchParams.
- BigInt.
- Blob.
- JSON.
- CSV.
- Git.
- GitHub Actions.
- GitHub Pages.

Node.js et Playwright sont utilisés dans
l'infrastructure de validation.

Ils ne sont pas nécessaires à l'exécution publique
de Network Inspector dans un navigateur compatible.

---

## Capacités de traitement

| Fonction | Capacité |
|---|---|
| Adressage IPv4 | 32 bits |
| Adressage IPv6 | 128 bits |
| Préfixes IPv4 | /0 à /32 |
| Préfixes IPv6 | /0 à /128 |
| Subdivision CIDR | 128 sous-réseaux par page |
| Planification VLSM | 128 besoins |
| Agrégation CIDR | 256 blocs |
| Network Visualizer | 128 entrées |
| CIDR Exclusion | 256 exclusions |
| Network Conflict Analyzer | 128 allocations |
| Address Space Manager | 128 allocations |
| Network Project Manager | 128 allocations par projet |
| Pagination Advanced IPAM | 32 éléments par page |
| Fichier de projet sélectionné | 1 Mio maximum |

Des limites internes supplémentaires contrôlent
la longueur des chaînes et la structure des données.

### Précision numérique

Les grandes valeurs numériques sont traitées
avec une arithmétique entière exacte.

L'utilisation de BigInt permet de représenter
l'ensemble de l'espace IPv6 :

```text
2^128 =

340282366920938463463374607431768211456
```

Les proportions graphiques et les taux d'utilisation
restent soumis à une précision d'affichage limitée.

Les capacités numériques associées sont conservées
sans perte de précision entière.

---

## Network Exporter

Network Inspector propose trois formats
de rapports techniques.

| Format | Utilisation |
|---|---|
| TXT | Rapport technique lisible |
| JSON | Résultats structurés et versionnés |
| CSV | Exploitation tabulaire des résultats |

### Catégories exportables

Les dix catégories historiques sont :

1. Analyse URL.
2. Analyse IP.
3. Calcul de sous-réseau IPv4.
4. Calcul de sous-réseau IPv6.
5. Conversion d'adresse IP.
6. Appartenance CIDR.
7. Comparaison CIDR.
8. Subdivision CIDR.
9. Planification VLSM.
10. Agrégation CIDR.

Le rapport TXT comprend également une section
consacrée aux informations et limites techniques.

Les rapports JSON et CSV contiennent uniquement
les catégories de résultats actuellement valides.

La subdivision exporte uniquement la page calculée.

### Fichiers générés

```text
takoubakoy-network-inspector.txt

takoubakoy-network-inspector.json

takoubakoy-network-inspector.csv
```

### Schéma d'exportation

```text
Network Exporter : 1.0.0

Schema Version : 1.0.0
```

Les grandes valeurs numériques sont conservées
sous forme de chaînes décimales exactes
dans les rapports structurés.

Le moteur CSV atténue les risques
liés à l'interprétation de certaines chaînes
comme des formules de tableur.

Cette protection ne garantit pas la sécurité
ou la compatibilité avec tous les logiciels.

Les résultats Advanced IPAM ne sont pas encore
intégrés aux rapports techniques généraux.

---

## Sauvegarde des projets réseau

Network Project Manager utilise son propre
format de sauvegarde JSON.

```text
takoubakoy-network-project.json
```

### Schéma de projet

```text
Network Project Manager : 1.0.0

Schema Version : 1.0.0
```

### Exemple

```json
{
  "application": "TAKOUBAKOY Network Project",
  "schemaVersion": "1.0.0",
  "name": "Laboratoire réseau",
  "description": "Exemple de plan d'adressage",
  "parentCidr": "192.168.10.0/24",
  "allocations": [
    {
      "label": "Administration",
      "cidr": "192.168.10.0/26"
    },
    {
      "label": "Développement",
      "cidr": "192.168.10.64/26"
    }
  ],
  "createdAt": "2026-12-31T12:00:00.000Z",
  "updatedAt": "2026-12-31T12:00:00.000Z"
}
```

Les dates présentées dans cet exemple sont illustratives.

Les fichiers de projets sont indépendants
des rapports JSON de Network Exporter.

Les rapports historiques de Network Exporter
ne sont pas des fichiers de projets réimportables
dans Network Project Manager.

Aucune sauvegarde persistante automatique
des projets n'est mise en place.

L'utilisateur doit sauvegarder son projet avant
de fermer ou de réinitialiser l'application.

---

## Intégration continue et validation automatisée

Le laboratoire utilise GitHub Actions pour automatiser
les vérifications fonctionnelles et de non-régression.

### Résultats Network Inspector v0.8.0

| Composant | Scénarios réussis | Statut |
|---|---:|---|
| Network Inspector | 18 / 18 | Success |
| Network Visualizer | 11 / 11 | Success |
| Network Exporter | 13 / 13 | Success |
| Network IPAM | 45 / 45 | Success |
| Network Address Space | 20 / 20 | Success |
| Network Project Manager | 24 / 24 | Success |
| Advanced IPAM UI | 22 / 22 | Success |
| **Total** | **153 / 153** | **Success** |

Sept workflows de validation ont été confirmés
avec succès.

La version 0.8.0 introduit 111 nouveaux scénarios :

- 89 scénarios de validation des nouveaux moteurs.
- 22 scénarios fonctionnels Advanced IPAM UI.

Ces vérifications complètent les 42 scénarios
historiques de Network Inspector v0.7.0.

### Workflows

```text
.github/workflows/

  network-inspector-tests.yml

  network-visualizer-tests.yml

  network-exporter-tests.yml

  network-ipam-tests.yml

  network-address-space-tests.yml

  network-project-manager-tests.yml

  network-ipam-ui-tests.yml
```

### Environnement de validation

- Branche : `lab-dev`.
- Infrastructure : GitHub Actions.
- Environnement : `ubuntu-latest`.
- JavaScript : Node.js 24.
- Automatisation : Playwright 1.66.1.
- Navigateur : Chromium.
- Dimensions mobiles simulées : 390 × 844 pixels.
- Serveur HTTP temporaire et local.
- Permissions GitHub limitées à la lecture du contenu.
- Données synthétiques.

### Principales vérifications

- Syntaxe JavaScript.
- Versions applicatives.
- Calculs IPv4 et IPv6.
- Précision numérique.
- Relations CIDR.
- Subdivision et pagination.
- Planification VLSM.
- Agrégation exacte.
- Visualisation réseau.
- Exportation TXT, JSON et CSV.
- Analyse des plages d'adresses IP.
- Conversion exacte des plages en blocs CIDR.
- Exclusion de blocs.
- Analyse des conflits mathématiques.
- Gestion des capacités allouées et libres.
- Validation des projets réseau.
- Sauvegarde et réimportation JSON.
- Rejet des fichiers de projets invalides.
- Conservation du projet actif après un import refusé.
- Invalidation des résultats obsolètes.
- Réinitialisation générale.
- Contrôle des erreurs JavaScript.
- Contrôle des requêtes externes pendant les essais.

### Historique de la validation automatisée

| Version | Workflows | Scénarios automatisés |
|---|---:|---:|
| 0.6.0 | 1 | 18 |
| 0.7.0 | 3 | 42 |
| 0.8.0 | 7 | 153 |

Les campagnes historiques et les vérifications isolées
sont documentées séparément.

Elles ne doivent pas être additionnées pour produire
un nombre cumulatif artificiel de tests.

### Déploiement

La publication du site repose sur GitHub Pages.

Le déploiement est distinct des sept workflows
de validation fonctionnelle.

La réussite du déploiement de Network Inspector v0.8.0
a été confirmée.

### Portée des résultats

Les résultats attestent la réussite des vérifications
définies dans les programmes de validation.

Ils ne constituent pas :

- Une certification de sécurité.
- Une mesure exhaustive de couverture du code.
- Une garantie d'absence de défaut.
- Une validation exhaustive des navigateurs.
- Un audit indépendant de tous les échanges réseau.

Les dimensions mobiles simulées ne remplacent pas
les essais sur des appareils physiques.

[Consulter GitHub Actions](https://github.com/TAKOUBAKOY90/takoubakoy-lab/actions)

---

## Expérimentations documentées

Le laboratoire conserve une documentation technique
de ses travaux expérimentaux.

| Nº | Expérimentation | Documentation |
|---:|---|---|
| 01 | System Diagnostic | [Consulter](laboratoire/experimentations/diagnostic-systeme.html) |
| 02 | Environnement Linux & Docker | [Consulter](laboratoire/experimentations/environnement-wsl2-docker.html) |
| 03 | Laboratoire réseau Docker & Nginx | [Consulter](laboratoire/experimentations/laboratoire-reseau-docker.html) |
| 04 | Déploiement multi-conteneurs Docker Compose | [Consulter](laboratoire/experimentations/deploiement-multi-conteneurs-docker-compose.html) |
| 05 | Sauvegarde et restauration des volumes Docker | [Consulter](laboratoire/experimentations/sauvegarde-restauration-volumes-docker.html) |
| 06 | Network Inspector | [Consulter](laboratoire/experimentations/network-inspector.html) |

[Accéder à la page Recherche & Innovation](https://takoubakoy90.github.io/takoubakoy-lab/laboratoire/)

---

## Structure du dépôt

Principaux répertoires et composants :

```text
takoubakoy-lab/
|
+-- .github/
|   +-- workflows/
|
+-- assets/
|   +-- css/
|   |   +-- style.css
|   |
|   +-- images/
|   |
|   +-- js/
|       +-- main.js
|       |
|       +-- modules/
|           +-- browser-info.js
|           +-- subnet-analyzer.js
|           +-- network-planner.js
|           +-- network-visualizer.js
|           +-- network-inspector.js
|           +-- network-visualizer-ui.js
|           +-- network-exporter.js
|           +-- network-exporter-ui.js
|           +-- network-ipam.js
|           +-- network-address-space.js
|           +-- network-project-manager.js
|           +-- network-ipam-ui.js
|
+-- diagnostic/
|
+-- network-inspector/
|   +-- index.html
|
+-- laboratoire/
|   +-- index.html
|   +-- experimentations/
|
+-- outils-solutions/
|
+-- securite/
|
+-- systemes/
|
+-- projets/
|
+-- ressources/
|
+-- index.html
|
+-- README.md
|
+-- CHANGELOG.md
```

Cette représentation présente les principaux composants
et n'est pas un inventaire exhaustif du dépôt.

---

## Exécution locale

Le site repose sur des technologies Web natives.

Pour consulter une copie locale du dépôt :

```bash
git clone https://github.com/TAKOUBAKOY90/takoubakoy-lab.git
cd takoubakoy-lab
git switch lab-dev
```

Un serveur HTTP local peut être utilisé
avec Python 3 :

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Ouvrir ensuite dans un navigateur :

```text
http://127.0.0.1:8765/
```

Accès direct à Network Inspector :

```text
http://127.0.0.1:8765/network-inspector/
```

Le serveur local sert les fichiers statiques.

Il n'effectue pas les calculs réseau,
qui restent exécutés côté navigateur.

---

## Confidentialité et limites techniques

### Network Inspector

- Les calculs sont exécutés localement dans le navigateur.
- Aucune requête réseau n'est effectuée par les modules d'analyse vers les adresses saisies.
- Aucun scan de ports distants n'est réalisé.
- Aucune découverte active d'équipements n'est effectuée.
- Aucune résolution DNS active n'est proposée.
- Aucun équipement réseau n'est configuré automatiquement.
- Les conflits détectés sont des relations mathématiques entre allocations déclarées.
- Les espaces libres calculés ne garantissent pas la disponibilité effective des adresses.
- Les proportions graphiques représentent des approximations d'affichage.
- Les valeurs numériques associées restent exactes.

Les analyses ne garantissent ni l'accessibilité
ni la sécurité d'une adresse réseau.

Le chargement initial de l'application hébergée
peut nécessiter une connexion Internet.

### Rapports et projets

Les fichiers TXT, JSON et CSV peuvent contenir
des informations réseau sensibles.

Les fichiers de projets peuvent également contenir
des noms, des descriptions et des plans d'adressage.

Les données exportées ne sont pas automatiquement
chiffrées.

L'utilisateur doit vérifier et protéger
les fichiers qu'il conserve ou partage.

La réinitialisation de l'application
ne supprime pas les fichiers déjà téléchargés.

### System Diagnostic

Les mesures de latence HTTP et de débit Internet
effectuent des requêtes nécessaires
à la réalisation des tests réseau.

System Diagnostic et Network Inspector
ont des fonctions et des comportements
réseau distincts.

---

## Méthodologie de recherche

Les travaux du laboratoire suivent une démarche
structurée :

1. **Définir** les objectifs et les hypothèses.
2. **Préparer** l'environnement expérimental.
3. **Expérimenter** dans des conditions maîtrisées.
4. **Mesurer** les résultats et les anomalies.
5. **Valider** les comportements observés.
6. **Documenter** les résultats et les limites.
7. **Publier** les réalisations validées.

L'automatisation accompagne la validation humaine
et contribue à la reproductibilité des travaux.

---

## Principes

- Comprendre avant d'utiliser.
- Privilégier la maîtrise et l'autonomie.
- Concevoir avec méthode et rigueur.
- Intégrer la sécurité dès la conception.
- Documenter les choix techniques.
- Tester et valider avant publication.
- Distinguer les résultats vérifiés des hypothèses.
- Préserver la confidentialité des données.
- Favoriser l'interopérabilité.
- Réduire les dépendances technologiques inutiles.

---

## Ambitions

- Concevoir des applications multiplateformes.
- Développer des solutions numériques indépendantes.
- Expérimenter de nouvelles technologies.
- Constituer un catalogue de logiciels.
- Développer des outils d'ingénierie réseau.
- Approfondir les technologies d'intelligence artificielle locale.
- Explorer les architectures multi-agents.
- Automatiser les processus de validation.
- Renforcer la maîtrise des infrastructures numériques.
- Proposer progressivement des solutions adaptées
  aux particuliers et aux entreprises.

---

## Perspectives de développement

### Network Inspector

Les prochaines orientations envisagées comprennent :

- Intégration des résultats Advanced IPAM
  aux rapports techniques généraux.
- Interopérabilité renforcée entre les modules.
- Transfert des plans VLSM vers les outils
  de gestion des espaces et des projets.
- Exportation des visualisations réseau.
- Amélioration de la gestion des projets.
- Évaluation de solutions de stockage local optionnel.
- Optimisation des performances.
- Amélioration de l'accessibilité.
- Extension des validations à plusieurs navigateurs.
- Renforcement de la couverture automatisée.

Ces orientations constituent des perspectives
de développement et non des fonctionnalités
déjà disponibles.

### TAKOUBAKOY LAB

Le laboratoire poursuit ses travaux dans les domaines :

- Intelligence artificielle locale.
- Ingénierie logicielle.
- Développement d'applications.
- Systèmes et virtualisation.
- Conteneurisation.
- Cybersécurité défensive.
- Diagnostic informatique.
- Ingénierie réseau.
- Indépendance numérique.

---

## Historique des versions

Network Inspector :

| Version | Évolution principale |
|---|---|
| 0.1.0 | Analyse URL et IP |
| 0.2.0 | Calculateur IPv4 |
| 0.3.0 | Calculateur IPv6 |
| 0.4.0 | IP Address Converter |
| 0.5.0 | Subnet Analyzer |
| 0.6.0 | Network Planner et validation automatisée |
| 0.7.0 | Network Visualizer et Network Exporter |
| 0.8.0 | Advanced IPAM et gestion des projets réseau |

Consulter le journal des modifications :

[CHANGELOG.md](CHANGELOG.md)

---

## Statut du projet

TAKOUBAKOY LAB est un laboratoire indépendant
en développement actif.

Network Inspector et System Diagnostic
constituent ses premiers outils numériques publics.

Les fonctionnalités existantes sont progressivement
documentées, testées, améliorées et étendues.

Les versions expérimentales ne constituent pas
des produits certifiés ou des garanties
de fonctionnement dans tous les environnements.

Dernière actualisation de cette présentation :
1er janvier 2027.

---

© 2026–2027 TAKOUBAKOY LAB — Tous droits réservés.

**TAKOUBAKOY LAB — Digital Independence.**
