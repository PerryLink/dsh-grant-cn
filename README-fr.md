# dsh-grant-cn

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Vérification préalable à la soumission pour les dossiers de subvention en Chine : liste de contrôle initiale de 26 points, arithmétique budgétaire, analyse récursive des pièces jointes, contrôles croisés inter-documents et rapports scellés REP v1.**

![Carte de résultat d'outil dsh-grant-cn dans DeepSeek Harness Web UI](docs/assets/dsh-grant-cn-tool-card-2026-12-13.png)

### Essayez d'abord ceci

> Exécute `grant_check` sur `./proposal.md` et liste tous les points manquants ainsi que les avertissements de texte fictif.

## Présentation

`dsh-grant-cn` fournit un autocontrôle structuré avant soumission pour les propositions de subvention chinoises (comme les dossiers de type NSFC) dans DeepSeek Harness. Il exécute une liste de contrôle configurable de 26 points avec localisateurs de caractères, valide l'arithmétique budgétaire et les tableaux texte, analyse récursivement un dossier de pièces avec hachage SHA-256 optionnel, recoupe les montants et métadonnées entre fichiers et produit un rapport combiné scellé REP v1.

## Démarrage rapide

Installez `dsh-research-core` et `dsh-grant-cn` dans votre profil DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-research-core dsh-grant-cn
```

Lancez `grant_check` sur votre texte de proposition (`.md`/`.txt`, ou `.doc`/`.docx` si le kit optionnel DSH Office est monté), validez les chiffres avec `grant_budget`, analysez les pièces avec `grant_pack` ou combinez le tout via `grant_report` (ou `/grant report <path>`).

> **Note sur les formats** : `.md` et `.txt` fonctionnent immédiatement ; `.doc`/`.docx` nécessitent le kit optionnel DSH Office, et les fichiers `.pdf` doivent d'abord être convertis en texte ou Markdown.

## Fonctionnalités principales

- **Liste de contrôle initiale de 26 points (`grant_check`)** : vérifie 16 points essentiels (titre, résumé, attribut de question scientifique A/B/C/D, justification, objectifs, contenu, plan, feuille de route technique, innovation, faisabilité, bases de recherche, budget, justification budgétaire, question scientifique clé, plan annuel, résultats attendus) et 10 points secondaires, en signalant les placeholders, titres dupliqués et sections trop courtes/longues tout en scellant un enregistrement REP v1.
- **Arithmétique et analyse budgétaire (`grant_budget`)** : valide les postes (`设备费`, `业务费`, `劳务费`, `间接费用` par défaut), les valeurs non négatives, les doublons, les totaux direct/indirect/global, la justification par poste, le mode forfaitaire et les règles de ratios datées fournies par l'appelant.
- **Analyse récursive des pièces (`grant_pack`)** : classe le texte principal, le tableau budgétaire, l'approbation éthique, les déclarations, CV, accords de coopération et résultats représentatifs avec limites de profondeur/entrées et hachage SHA-256 optionnel.
- **Contrôles croisés et rapport combiné (`grant_crosscheck`, `grant_report`)** : recoupe les montants budgétaires, métadonnées du projet et années du plan annuel entre fichiers, avec export Markdown, JSON, SARIF 2.1.0 et REP v1 scellé.
- **Questionnaire de faits d'éligibilité (`grant_eligibility`) et surfaces optionnelles** : liste les faits à confirmer (âge, titre, projets actifs, organismes partenaires) sans rendre de verdict d'éligibilité ; monte en option la compétence `grant-cn`, la commande `/grant` et les cartes Web.

## Fonctionnement

![Pipeline de pré-vérification dsh-grant-cn](docs/assets/dsh-grant-cn-flow-v5-light.svg)

1. `grant_check` découpe la proposition en sections, évalue le pack intégré `nsfc-starter@grant-cn/v0.2.0` (ou un pack JSON personnalisé), attache des ancres de caractères/citations et scelle un enregistrement REP v1.
2. `grant_budget` et `grant_pack` auditent indépendamment les tableaux budgétaires et le répertoire des pièces.
3. `grant_crosscheck` et `grant_report` recoupent chiffres et métadonnées entre artefacts et exportent Markdown, JSON et SARIF sous `<root>/exports/grant-report-<id>/`.

## Commandes, outils et interface

| Surface | Nom | Rôle |
| --- | --- | --- |
| Outil | `grant_check` | Exécute la liste de 26 points avec localisateurs et scelle un enregistrement REP v1 |
| Outil | `grant_budget` | Valide les postes budgétaires, les totaux direct/indirect/global et les politiques de ratios datées |
| Outil | `grant_pack` | Analyse récursivement un répertoire de pièces avec hachage SHA-256 optionnel |
| Outil | `grant_crosscheck` | Recoupe montants budgétaires, métadonnées et années du plan annuel entre fichiers |
| Outil | `grant_report` | Combine checklist, budget, pièces et contrôles croisés en Markdown, JSON, SARIF et REP |
| Outil | `grant_eligibility` | Génère un questionnaire structuré de confirmation à partir des faits/règles fournis |
| Commande | `/grant` | Exécute directement `check`, `budget`, `pack`, `report` ou `help` lorsque `ctx.commands` est monté |

## Configuration

Les packs de liste de contrôle, schémas de politiques datées, sous-commandes `/grant` et codes d'erreur sont documentés dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et limitations connues

- **Exécution strictement locale** : lit uniquement les fichiers locaux de l'espace de travail, refuse les sessions liées à un hôte distant (`REMOTE_HOST_UNSUPPORTED`) et ne téléverse jamais le contenu du dossier.
- **Contrôle lexical et structurel uniquement** : ne fournit ni prédiction de financement, ni avis d'évaluation, ni décision officielle d'éligibilité, et n'embarque pas les taux officiels de frais indirects ni les quotas.
- **Formats PDF et Office** : les PDF doivent d'abord être extraits via `dsh-doc-anchor` ; la conversion `.doc`/`.docx` requiert le kit local optionnel DSH Office ou une conversion préalable en `.md`/`.txt`.

## Compatibilité

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · OS : Windows / macOS / Linux · Licence : Apache-2.0

## Extensions et utilisation avancée

- **Packs personnalisés** : fournissez un pack JSON personnalisé pour surcharger les règles d'éléments, filtres `schemes`, `abstractMaxChars` et `minSectionChars`.
- **Vérification hors ligne du sceau** : exécutez `dsh-rep-verify <record.rep.json> --objects <REP store>/objects` pour vérifier hors ligne tout rapport scellé.

## FAQ

**Pourquoi les outils `grant_*` n'apparaissent-ils pas en mode Chat de DeepSeek Harness ?**
Le mode Chat de DeepSeek Harness `0.3.0-rc.3+` restreint les outils du modèle à la recherche et à la récupération web ; passez en mode Standard ou PTC, ou utilisez `/grant`.

**`grant_eligibility` décide-t-il si un candidat respecte les limites d'âge ou de quota NSFC ?**
Non. Il structure uniquement les faits à confirmer par rapport au guide officiel de l'année en cours.

## Écosystème et interopérabilité

`dsh-grant-cn` fonctionne avec `dsh-research-core`, `dsh-doc-anchor`, `dsh-irb`, `dsh-dmp`, `dsh-nsfc-form-check` et `dsh-academic-workbench`. Consultez toute la famille de plugins dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm test
pnpm build
```

Distribué sous licence [Apache-2.0](LICENSE). Plugin communautaire non affilié à DeepSeek.
