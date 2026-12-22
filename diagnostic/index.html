<!DOCTYPE html>
<html lang="fr">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">

  <title>System Diagnostic — TAKOUBAKOY LAB</title>

  <meta name="description" content="Tableau de bord de diagnostic informatique : navigateur, processeur, mémoire, affichage, GPU, connexion réseau et mesures de performances.">

  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#080b12">

  <link rel="canonical" href="https://takoubakoy90.github.io/takoubakoy-lab/diagnostic/">

  <!-- Open Graph -->
  <meta property="og:type" content="website">
  <meta property="og:title" content="System Diagnostic — TAKOUBAKOY LAB">
  <meta property="og:description" content="Explorez votre environnement numérique et mesurez les performances de votre connexion.">
  <meta property="og:url" content="https://takoubakoy90.github.io/takoubakoy-lab/diagnostic/">
  <meta property="og:image" content="https://takoubakoy90.github.io/takoubakoy-lab/assets/images/og-takoubakoy-lab.png">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="TAKOUBAKOY LAB">

  <link rel="icon" type="image/svg+xml" href="../assets/images/favicon.svg">
  <link rel="stylesheet" href="../assets/css/style.css">

  <style>

    /* SYSTEM DIAGNOSTIC DASHBOARD */

    .diagnostic-hero {
      max-width: var(--content-width);
      margin: 0 auto;
      padding: 75px 24px 40px;
    }

    .diagnostic-hero h1 {
      margin-bottom: 20px;
      font-size: clamp(2.4rem, 6vw, 4.5rem);
      line-height: 1.08;
      letter-spacing: -0.045em;
    }

    .diagnostic-hero h1 span {
      color: var(--accent-blue);
    }

    .diagnostic-section {
      max-width: var(--content-width);
      margin: 0 auto;
      padding: 36px 24px;
    }

    /* Barre d'actions */

    .diagnostic-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
      margin-bottom: 20px;
    }

    .diagnostic-page button {
      font: inherit;
      cursor: pointer;
    }

    .diagnostic-page button:disabled {
      opacity: 0.45;
      cursor: not-allowed;
      transform: none;
    }

    .diagnostic-page button:disabled:hover {
      background: rgba(59, 150, 255, 0.09);
      color: var(--text-main);
    }

    #diag-last-update {
      color: var(--text-muted);
      font-size: 0.85rem;
    }

    /* Informations système */

    .system-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }

    .system-card {
      min-width: 0;
      padding: 26px;
      border: 1px solid var(--border-color);
      border-radius: var(--radius);
      background: var(--bg-card);
    }

    .system-card h3 {
      margin-bottom: 22px;
      font-size: 1.15rem;
    }

    .system-value {
      display: block;
      margin-top: 6px;
      color: var(--accent-blue);
      font-size: 1.8rem;
      font-weight: 800;
      line-height: 1.3;
      overflow-wrap: anywhere;
    }

    .system-details {
      display: grid;
      gap: 12px;
    }

    .system-details dt {
      color: var(--text-muted);
      font-size: 0.85rem;
    }

    .system-details dd {
      color: var(--text-main);
      font-size: 0.96rem;
      font-weight: 600;
      overflow-wrap: anywhere;
    }

    .system-card-wide {
      grid-column: span 2;
    }

    /* Connexion réseau */

    .diagnostic-network-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }

    .diagnostic-panel {
      min-width: 0;
      padding: 28px;
      border: 1px solid var(--border-color);
      border-radius: var(--radius);
      background: var(--bg-card);
    }

    .diagnostic-panel h3 {
      margin-bottom: 20px;
      font-size: 1.25rem;
    }

    .diagnostic-panel p {
      margin-bottom: 16px;
      color: var(--text-muted);
    }

    .diagnostic-panel .primary-link {
      margin-top: 12px;
    }

    .speed-test-panel {
      min-width: 0;
    }

    .speed-quality-panel {
      margin-top: 24px;
      padding: 20px;
      border: 1px solid var(--border-color);
      border-radius: 10px;
      background: var(--bg-secondary);
    }

    .speed-quality-panel h4 {
      margin-bottom: 10px;
      font-size: 1rem;
    }

    .speed-quality-panel p {
      margin-bottom: 0;
    }

    .consent-control {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      margin-top: 22px;
      padding: 16px;
      border: 1px solid var(--border-color);
      border-radius: 9px;
      background: var(--bg-secondary);
      color: var(--text-muted);
      font-size: 0.9rem;
      cursor: pointer;
    }

    .consent-control input {
      width: 20px;
      height: 20px;
      margin-top: 3px;
      flex-shrink: 0;
      accent-color: var(--accent-blue);
    }

    .network-test-result {
      margin: 24px 0 16px;
    }

    .network-test-result strong {
      display: block;
      color: var(--accent-blue);
      font-size: 1.8rem;
      line-height: 1.3;
      overflow-wrap: anywhere;
    }

    .test-status {
      margin-top: 16px;
      font-size: 0.85rem;
      color: var(--text-muted);
      overflow-wrap: anywhere;
    }

    /* Tableau de bord des performances */

    .network-dashboard {
      min-width: 0;
      max-width: 100%;
    }

    .network-statistics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
      margin-bottom: 24px;
    }

    .network-statistic {
      min-width: 0;
      padding: 24px;
      border: 1px solid var(--border-color);
      border-radius: var(--radius);
      background: var(--bg-card);
    }

    .network-statistic span {
      display: block;
      margin-bottom: 12px;
      color: var(--text-muted);
      font-size: 0.86rem;
    }

    .network-statistic strong {
      display: block;
      color: var(--accent-blue);
      font-size: 1.5rem;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    /* Graphiques */

    .chart-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }

    .network-chart {
      min-width: 0;
      padding: 24px;
      border: 1px solid var(--border-color);
      border-radius: var(--radius);
      background: var(--bg-card);
    }

    .network-chart h3 {
      margin-bottom: 20px;
      font-size: 1.1rem;
    }

    .network-chart canvas {
      display: block;
      width: 100%;
      max-width: 100%;
      height: auto;
    }

    .network-dashboard-note {
      margin-top: 20px;
      color: var(--text-muted);
      font-size: 0.85rem;
    }

    /* Historique */

    .speed-history-panel {
      margin-top: 24px;
      padding: 28px;
      border: 1px solid var(--border-color);
      border-radius: var(--radius);
      background: var(--bg-card);
    }

    .speed-history-panel h3 {
      margin-bottom: 20px;
    }

    #diag-speed-history {
      display: grid;
      gap: 12px;
      margin-bottom: 24px;
      list-style: none;
    }

    #diag-speed-history li {
      padding: 16px;
      border: 1px solid var(--border-color);
      border-radius: 8px;
      background: var(--bg-secondary);
      color: var(--text-muted);
      font-size: 0.92rem;
      overflow-wrap: anywhere;
    }

    .history-note {
      margin-top: 20px;
      color: var(--text-muted);
      font-size: 0.85rem;
    }

    .history-clear-button {
      border-color: var(--accent-red);
      background: rgba(255, 83, 100, 0.06);
    }

    /* Informations et confidentialité */

    .diagnostic-note {
      padding: 24px;
      border-left: 3px solid var(--accent-blue);
      border-radius: 8px;
      background: var(--bg-card);
    }

    .diagnostic-note h3 {
      margin-bottom: 14px;
    }

    .diagnostic-note p {
      color: var(--text-muted);
    }

    .diagnostic-note p + p {
      margin-top: 18px;
    }

    .diagnostic-note .primary-link {
      margin-top: 22px;
    }

    @media (max-width: 900px) {

      .system-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .chart-grid {
        grid-template-columns: 1fr;
      }

    }

    @media (max-width: 600px) {

      .diagnostic-hero {
        padding: 50px 20px 30px;
      }

      .diagnostic-hero h1 {
        font-size: 2.5rem;
      }

      .diagnostic-section {
        padding: 26px 20px;
      }

      .system-grid,
      .diagnostic-network-grid,
      .network-statistics {
        grid-template-columns: 1fr;
      }

      .system-card-wide {
        grid-column: auto;
      }

      .system-card,
      .diagnostic-panel,
      .network-chart,
      .network-statistic,
      .speed-history-panel {
        padding: 22px;
      }

      .diagnostic-toolbar {
        align-items: stretch;
        flex-direction: column;
      }

      .diagnostic-toolbar button {
        justify-content: center;
        width: 100%;
      }

      .network-test-result strong {
        font-size: 1.6rem;
      }

    }

  </style>

  <!-- JavaScript TAKOUBAKOY LAB -->
  <script src="../assets/js/modules/browser-info.js" defer></script>
  <script src="../assets/js/modules/system-diagnostic.js" defer></script>
  <script src="../assets/js/main.js" defer></script>

</head>

<body>

  <!-- EN-TÊTE -->
  <header class="site-header">

    <a href="../index.html" class="brand"
       aria-label="TAKOUBAKOY LAB - Accueil">

      <img
        src="../assets/images/takoubakoy-lab-logo.svg"
        alt="TAKOUBAKOY LAB — Digital Independence"
        class="brand-logo">

    </a>

    <button
      type="button"
      class="menu-toggle"
      aria-label="Ouvrir le menu"
      aria-expanded="false"
      aria-controls="main-navigation">

      <span class="menu-icon" aria-hidden="true"></span>

    </button>

    <nav
      class="main-nav"
      id="main-navigation"
      aria-label="Navigation principale">

      <a href="../index.html">Accueil</a>
      <a href="../outils-solutions/">IA &amp; Solutions</a>
      <a href="../securite/">Cybersécurité</a>
      <a href="../systemes/">Systèmes</a>
      <a href="../projets/">Projets</a>
      <a href="../laboratoire/">Recherche</a>
      <a href="../ressources/">Ressources</a>

    </nav>

  </header>

  <main class="diagnostic-page">

    <!-- PRÉSENTATION -->
    <section class="diagnostic-hero">

      <p class="eyebrow">
        OUTIL DE DIAGNOSTIC INFORMATIQUE
      </p>

      <h1>
        System <span>Diagnostic</span>
      </h1>

      <p class="hero-description">
        Explorez les informations techniques
        accessibles depuis votre navigateur,
        analysez votre environnement numérique
        et mesurez les performances de votre connexion.
      </p>

      <div class="diagnostic-toolbar">

        <button
          type="button"
          id="diag-refresh"
          class="primary-link">

          Actualiser le diagnostic
          <span aria-hidden="true">↻</span>

        </button>

        <button
          type="button"
          id="diag-export"
          class="primary-link">

          Télécharger le rapport
          <span aria-hidden="true">↓</span>

        </button>

      </div>

      <p id="diag-last-update" aria-live="polite">
        Diagnostic en attente d'initialisation.
      </p>

      <noscript>

        <p class="report-note">
          JavaScript doit être activé pour utiliser
          les fonctionnalités de diagnostic.
        </p>

      </noscript>

    </section>

    <!-- INFORMATIONS SYSTÈME -->
    <section class="diagnostic-section" id="diagnostic">

      <div class="section-heading">

        <h2>Informations système</h2>

        <p>
          Caractéristiques disponibles
          depuis votre environnement de navigation.
        </p>

      </div>

      <div class="system-grid">

        <!-- NAVIGATEUR -->
        <article class="system-card">

          <h3>Navigateur &amp; plateforme</h3>

          <dl class="system-details">

            <dt>Navigateur</dt>
            <dd id="diag-user-agent">En attente</dd>

            <dt>Plateforme</dt>
            <dd id="diag-platform">En attente</dd>

            <dt>Langue</dt>
            <dd id="diag-language">En attente</dd>

          </dl>

        </article>

        <!-- PROCESSEUR -->
        <article class="system-card">

          <h3>Processeur</h3>

          <p>Processeurs logiques exposés</p>

          <strong
            id="diag-cores"
            class="system-value">
            En attente
          </strong>

        </article>

        <!-- MÉMOIRE -->
        <article class="system-card">

          <h3>Mémoire estimée</h3>

          <p>Valeur exposée par le navigateur</p>

          <strong
            id="diag-memory"
            class="system-value">
            En attente
          </strong>

        </article>

        <!-- ÉCRAN -->
        <article class="system-card">

          <h3>Affichage</h3>

          <dl class="system-details">

            <dt>Résolution exposée</dt>
            <dd id="diag-resolution">En attente</dd>

            <dt>Densité de pixels</dt>
            <dd id="diag-pixel-ratio">En attente</dd>

          </dl>

        </article>

        <!-- GPU -->
        <article class="system-card system-card-wide">

          <h3>Processeur graphique &amp; WebGL</h3>

          <dl class="system-details">

            <dt>WebGL</dt>
            <dd id="diag-webgl">En attente</dd>

            <dt>Fabricant</dt>
            <dd id="diag-gpu-vendor">En attente</dd>

            <dt>Processeur graphique</dt>
            <dd id="diag-gpu-renderer">En attente</dd>

          </dl>

        </article>

      </div>

    </section>

    <!-- CONNEXION RÉSEAU -->
    <section class="diagnostic-section" id="connexion">

      <div class="section-heading">

        <h2>Connexion réseau</h2>

        <p>
          Informations exposées par le navigateur
          et mesure du temps de réponse HTTP.
        </p>

      </div>

      <div class="diagnostic-network-grid">

        <article class="diagnostic-panel">

          <h3>État de la connexion</h3>

          <dl class="system-details">

            <dt>État réseau</dt>
            <dd id="diag-online">En attente</dd>

            <dt>Type de connexion</dt>
            <dd id="diag-network-type">En attente</dd>

            <dt>Profil réseau estimé</dt>
            <dd id="diag-network-profile">En attente</dd>

            <dt>Débit descendant estimé</dt>
            <dd id="diag-network-downlink">En attente</dd>

            <dt>Latence estimée</dt>
            <dd id="diag-network-rtt">En attente</dd>

            <dt>Économie de données</dt>
            <dd id="diag-network-save-data">En attente</dd>

          </dl>

        </article>

        <!-- LATENCE HTTP -->
        <article class="diagnostic-panel">

          <h3>Latence HTTP</h3>

          <p>
            Mesure du temps de réponse
            de trois requêtes HTTP
            vers le serveur du site TAKOUBAKOY LAB.
          </p>

          <div class="network-test-result">

            <strong id="diag-http-latency">
              Non testée
            </strong>

          </div>

          <button
            type="button"
            id="diag-http-test"
            class="primary-link">

            Tester la latence HTTP

          </button>

          <p
            id="diag-http-status"
            class="test-status"
            aria-live="polite">

            Aucun test effectué.

          </p>

        </article>

      </div>

    </section>

    <!-- TEST DE DÉBIT -->
    <section class="diagnostic-section" id="test-debit">

      <div class="section-heading">

        <h2>Test de débit Internet</h2>

      </div>

      <div class="diagnostic-panel speed-test-panel">

        <p>
          Estimez le débit descendant
          en téléchargeant un fichier de test
          depuis le serveur du site.
          La limite visée est de 1 Mo de données.
        </p>

        <label class="consent-control">

          <input
            type="checkbox"
            id="diag-speed-consent">

          <span>
            J'autorise le téléchargement
            des données nécessaires au test de débit.
          </span>

        </label>

        <button
          type="button"
          id="diag-speed-test"
          class="primary-link"
          disabled>

          Lancer le test de débit

        </button>

        <div class="network-test-result">

          <p>Débit descendant mesuré</p>

          <strong id="diag-speed-result">
            Non testé
          </strong>

        </div>

        <p
          id="diag-speed-status"
          class="test-status"
          aria-live="polite">

          En attente de votre autorisation.

        </p>

        <div class="speed-quality-panel">

          <h4>Évaluation indicative du débit</h4>

          <p id="diag-speed-quality" aria-live="polite">

            En attente d'un test.

          </p>

        </div>

      </div>

    </section>

    <!-- TABLEAU DE BORD RÉSEAU -->
    <section class="diagnostic-section" id="performances">

      <div class="section-heading">

        <h2>Performances réseau</h2>

        <p>
          Statistiques établies à partir
          des trois dernières mesures conservées.
        </p>

      </div>

      <div class="network-dashboard">

        <div class="network-statistics">

          <article class="network-statistic">

            <span>Dernier débit mesuré</span>

            <strong id="diag-speed-latest">
              Non disponible
            </strong>

          </article>

          <article class="network-statistic">

            <span>Débit moyen</span>

            <strong id="diag-speed-average">
              Non disponible
            </strong>

          </article>

          <article class="network-statistic">

            <span>Meilleur débit enregistré</span>

            <strong id="diag-speed-best">
              Non disponible
            </strong>

          </article>

        </div>

        <div class="chart-grid">

          <!-- GRAPHIQUE DÉBIT -->
          <article class="network-chart">

            <h3>Évolution du débit descendant</h3>

            <canvas
              id="diag-speed-chart"
              width="600"
              height="220"
              role="img"
              aria-label="Graphique de l'évolution des débits mesurés">

              Graphique des débits mesurés.

            </canvas>

          </article>

          <!-- GRAPHIQUE LATENCE -->
          <article class="network-chart">

            <h3>Évolution de la latence HTTP</h3>

            <canvas
              id="diag-latency-chart"
              width="600"
              height="220"
              role="img"
              aria-label="Graphique de l'évolution de la latence HTTP">

              Graphique des latences HTTP mesurées.

            </canvas>

          </article>

        </div>

        <p class="network-dashboard-note">

          Les graphiques représentent les mesures
          enregistrées localement dans ce navigateur.

        </p>

      </div>

      <!-- HISTORIQUE -->
      <div class="speed-history-panel">

        <h3>Historique des tests de débit</h3>

        <ul id="diag-speed-history" aria-live="polite">

          <li>Aucun test enregistré.</li>

        </ul>

        <button
          type="button"
          id="diag-speed-history-clear"
          class="primary-link history-clear-button">

          Effacer les historiques

        </button>

        <p class="history-note">

          Cette action efface les historiques
          de débit et de latence HTTP conservés
          par l'outil dans ce navigateur.

        </p>

      </div>

    </section>

    <!-- INFORMATIONS ET CONFIDENTIALITÉ -->
    <section class="diagnostic-section" id="confidentialite">

      <div class="section-heading">

        <h2>Informations &amp; limites techniques</h2>

      </div>

      <div class="diagnostic-note">

        <h3>Comprendre la portée du diagnostic</h3>

        <p>
          Les informations système dépendent
          des fonctionnalités et des règles
          de confidentialité du navigateur.
        </p>

        <p>
          Les estimations de mémoire,
          les processeurs logiques,
          les informations graphiques
          et les données réseau ne constituent pas
          un inventaire exhaustif du matériel.
        </p>

        <p>
          Les mesures HTTP et de débit
          correspondent à des échanges avec le serveur
          du site. Elles ne représentent pas
          nécessairement les performances maximales
          de la connexion Internet.
        </p>

        <p>
          Le module génère le rapport
          et conserve les historiques localement.
          Les tests réseau déclenchent toutefois
          des requêtes vers le serveur du site.
        </p>

        <p>
          Le rapport exporté peut contenir
          des informations techniques sur votre appareil.
          Vérifiez son contenu avant de le partager.
        </p>

        <a
          href="../laboratoire/experimentations/diagnostic-systeme.html"
          class="primary-link">

          Consulter la fiche technique
          <span aria-hidden="true">→</span>

        </a>

      </div>

    </section>

  </main>

  <!-- PIED DE PAGE -->
  <footer class="site-footer">

    <p class="footer-brand">TAKOUBAKOY LAB</p>

    <p class="footer-tagline">Digital Independence</p>

    <nav class="footer-nav" aria-label="Navigation de pied de page">

      <a href="../outils-solutions/">IA &amp; Solutions</a>
      <a href="../securite/">Cybersécurité</a>
      <a href="../systemes/">Systèmes</a>
      <a href="../projets/">Projets</a>
      <a href="../laboratoire/">Recherche</a>
      <a href="../ressources/">Ressources</a>

    </nav>

    <p class="footer-copy">
      © 2026 TAKOUBAKOY LAB — Tous droits réservés.
    </p>

  </footer>

</body>
</html>