/* ========================================
   TAKOUBAKOY LAB — System Diagnostic
   Module : Diagnostic environnement
   Version : 1.7.2
   Network Test Hardening
======================================== */

(() => {
  "use strict";

  const initSystemDiagnostic = () => {

    const getInfo = window.TAKOUBAKOY?.getBrowserInfo;

    if (typeof getInfo !== "function") return;

    const VERSION = "1.7.2";

    const HISTORY_KEY = "takoubakoy_speed_history";
    const LATENCY_HISTORY_KEY = "takoubakoy_latency_history";

    const MAX_HISTORY = 3;
    const MAX_BYTES = 1000000;

    const HTTP_TIMEOUT = 15000;
    const SPEED_TIMEOUT = 20000;

    let activeNetworkTest = false;

    /* ========================================
       UTILITAIRES
    ======================================== */

    const getElement = id => document.getElementById(id);

    const setValue = (id, value) => {
      const element = getElement(id);

      if (element) {
        element.textContent = String(
          value ?? "Non disponible"
        );
      }
    };

    const formatValue = value => {
      if (
        value === undefined ||
        value === null ||
        value === ""
      ) {
        return "Non disponible";
      }

      return String(value);
    };

    const formatBoolean = value => {
      if (typeof value !== "boolean") {
        return "Non disponible";
      }

      return value ? "Activée" : "Désactivée";
    };

    const getBrowserName = userAgent => {

      const ua = String(userAgent || "");

      if (/SamsungBrowser\//i.test(ua)) {
        return "Samsung Internet";
      }

      if (/Edg(?:A|iOS)?\/|Edge\//i.test(ua)) {
        return "Microsoft Edge";
      }

      if (/OPR\/|Opera\/|OPiOS\//i.test(ua)) {
        return "Opera";
      }

      if (/Firefox\/|FxiOS\//i.test(ua)) {
        return "Mozilla Firefox";
      }

      if (/Chrome\/|CriOS\//i.test(ua)) {
        return "Google Chrome";
      }

      if (/Safari\//i.test(ua)) {
        return "Apple Safari";
      }

      return "Navigateur non identifié";
    };

    /* ========================================
       GESTION DES HISTORIQUES
    ======================================== */

    const readHistory = (key, validator) => {
      try {
        const stored = localStorage.getItem(key);

        const history = stored
          ? JSON.parse(stored)
          : [];

        if (!Array.isArray(history)) {
          return [];
        }

        return history
          .filter(item => item && validator(item))
          .slice(0, MAX_HISTORY);

      } catch (error) {
        return [];
      }
    };

    const readSpeedHistory = () => {
      return readHistory(
        HISTORY_KEY,
        item =>
          Number.isFinite(item.speed) &&
          item.speed >= 0 &&
          Number.isFinite(item.bytes) &&
          item.bytes > 0 &&
          item.bytes <= MAX_BYTES &&
          typeof item.date === "string" &&
          Number.isFinite(Date.parse(item.date))
      );
    };

    const readLatencyHistory = () => {
      return readHistory(
        LATENCY_HISTORY_KEY,
        item =>
          Number.isFinite(item.latency) &&
          item.latency >= 0 &&
          typeof item.date === "string" &&
          Number.isFinite(Date.parse(item.date))
      );
    };

    const saveSpeedHistory = (speed, bytes) => {
      try {
        const history = readSpeedHistory();

        history.unshift({
          speed,
          bytes,
          date: new Date().toISOString()
        });

        localStorage.setItem(
          HISTORY_KEY,
          JSON.stringify(
            history.slice(0, MAX_HISTORY)
          )
        );

        return true;

      } catch (error) {
        return false;
      }
    };

    const saveLatencyHistory = latency => {
      try {
        const history = readLatencyHistory();

        history.unshift({
          latency,
          date: new Date().toISOString()
        });

        localStorage.setItem(
          LATENCY_HISTORY_KEY,
          JSON.stringify(
            history.slice(0, MAX_HISTORY)
          )
        );

        return true;

      } catch (error) {
        return false;
      }
    };

    /* ========================================
       INFORMATIONS SYSTÈME
    ======================================== */

    const updateDiagnostic = () => {

      const info = getInfo();

      const network = info.network || {};
      const graphics = info.graphics || {};
      const screen = info.screen || {};

      setValue(
        "diag-user-agent",
        getBrowserName(info.userAgent)
      );

      setValue(
        "diag-platform",
        formatValue(info.platform)
      );

      setValue(
        "diag-language",
        formatValue(info.language)
      );

      setValue(
        "diag-cores",
        formatValue(info.cores)
      );

      setValue(
        "diag-memory",
        typeof info.memory === "number"
          ? `${info.memory} Go (estimation)`
          : formatValue(info.memory)
      );

      setValue(
        "diag-resolution",
        Number.isFinite(screen.width) &&
        Number.isFinite(screen.height)
          ? `${screen.width} × ${screen.height} pixels`
          : "Non disponible"
      );

      setValue(
        "diag-pixel-ratio",
        Number.isFinite(screen.pixelRatio)
          ? `${screen.pixelRatio}x`
          : "Non disponible"
      );

      setValue(
        "diag-online",
        info.online ? "Connecté" : "Hors ligne"
      );

      setValue(
        "diag-network-type",
        network.type || "Non disponible"
      );

      setValue(
        "diag-network-profile",
        network.effectiveType || "Non disponible"
      );

      setValue(
        "diag-network-downlink",
        Number.isFinite(network.downlink)
          ? `${network.downlink} Mbit/s (estimation)`
          : "Non disponible"
      );

      setValue(
        "diag-network-rtt",
        Number.isFinite(network.rtt)
          ? `${network.rtt} ms (estimation)`
          : "Non disponible"
      );

      setValue(
        "diag-network-save-data",
        formatBoolean(network.saveData)
      );

      setValue(
        "diag-webgl",
        graphics.available
          ? `Disponible (${formatValue(graphics.version)})`
          : "Non disponible"
      );

      setValue(
        "diag-gpu-vendor",
        graphics.vendor || "Non disponible"
      );

      setValue(
        "diag-gpu-renderer",
        graphics.renderer || "Non disponible"
      );

      setValue(
        "diag-last-update",
        `Dernière actualisation : ${new Date().toLocaleString("fr-FR")}`
      );

      document.documentElement.classList.add(
        "system-diagnostic-ready"
      );
    };

    /* ========================================
       GRAPHIQUES CANVAS
    ======================================== */

    const drawChart = (
      canvasId,
      values,
      unit,
      color
    ) => {

      const canvas = getElement(canvasId);

      if (!canvas) return;

      const context = canvas.getContext("2d");

      if (!context) return;

      const width = canvas.width;
      const height = canvas.height;

      const padding = 42;
      const rightPadding = 100;

      context.clearRect(0, 0, width, height);

      context.font = "13px Arial";
      context.fillStyle = "#a3afc2";
      context.strokeStyle = "#344054";
      context.lineWidth = 1;

      context.beginPath();

      context.moveTo(padding, 15);

      context.lineTo(
        padding,
        height - padding
      );

      context.lineTo(
        width - rightPadding,
        height - padding
      );

      context.stroke();

      if (values.length === 0) {

        context.fillText(
          "Aucune mesure disponible",
          padding + 10,
          height / 2
        );

        return;
      }

      const maximum = Math.max(
        ...values.map(item => item.value),
        1
      );

      const minimum = 0;

      const range = Math.max(
        maximum - minimum,
        1
      );

      const chartWidth =
        width - padding - rightPadding;

      const points = values.map(
        (item, index) => {

          const x = values.length === 1
            ? padding + chartWidth / 2
            : padding +
              index * chartWidth /
              (values.length - 1);

          const y = height - padding -
            ((item.value - minimum) / range) *
            (height - padding - 35);

          return {
            x,
            y,
            value: item.value
          };
        }
      );

      context.strokeStyle = color;
      context.lineWidth = 3;

      context.beginPath();

      points.forEach((point, index) => {

        if (index === 0) {
          context.moveTo(point.x, point.y);
        } else {
          context.lineTo(point.x, point.y);
        }

      });

      context.stroke();

      points.forEach((point, index) => {

        context.fillStyle = color;

        context.beginPath();

        context.arc(
          point.x,
          point.y,
          5,
          0,
          Math.PI * 2
        );

        context.fill();

        context.fillStyle = "#f2f5fa";

        const label =
          `${point.value.toFixed(1)} ${unit}`;

        const labelWidth =
          context.measureText(label).width;

        const labelX =
          point.x + labelWidth + 14 > width - 8
            ? point.x - labelWidth - 8
            : point.x + 7;

        context.fillText(
          label,
          Math.max(4, labelX),
          Math.max(point.y - 12, 15)
        );

        context.fillStyle = "#a3afc2";

        context.fillText(
          `Test ${index + 1}`,
          point.x - 20,
          height - 12
        );

      });
    };

    /* ========================================
       TABLEAU DE BORD RÉSEAU
    ======================================== */

    const renderNetworkDashboard = () => {

      const speeds = readSpeedHistory();
      const latencies = readLatencyHistory();

      if (speeds.length > 0) {

        const values = speeds.map(
          item => item.speed
        );

        const average = values.reduce(
          (sum, value) => sum + value,
          0
        ) / values.length;

        setValue(
          "diag-speed-latest",
          `${values[0].toFixed(2)} Mbit/s`
        );

        setValue(
          "diag-speed-average",
          `${average.toFixed(2)} Mbit/s`
        );

        setValue(
          "diag-speed-best",
          `${Math.max(...values).toFixed(2)} Mbit/s`
        );

      } else {

        setValue(
          "diag-speed-latest",
          "Non disponible"
        );

        setValue(
          "diag-speed-average",
          "Non disponible"
        );

        setValue(
          "diag-speed-best",
          "Non disponible"
        );
      }

      drawChart(
        "diag-speed-chart",
        speeds.slice().reverse().map(
          item => ({
            value: item.speed
          })
        ),
        "Mbit/s",
        "#2788f5"
      );

      drawChart(
        "diag-latency-chart",
        latencies.slice().reverse().map(
          item => ({
            value: item.latency
          })
        ),
        "ms",
        "#ed3548"
      );
    };

    const renderSpeedHistory = () => {

      const list = getElement(
        "diag-speed-history"
      );

      if (!list) return;

      const history = readSpeedHistory();

      list.replaceChildren();

      if (history.length === 0) {

        const item = document.createElement("li");

        item.textContent =
          "Aucun test enregistré.";

        list.appendChild(item);

        return;
      }

      history.forEach(test => {

        const item = document.createElement("li");

        const date = new Date(test.date);

        item.textContent =
          `${date.toLocaleString("fr-FR")} — ` +
          `${test.speed.toFixed(2)} Mbit/s — ` +
          `${(test.bytes / 1000000).toFixed(3)} Mo`;

        list.appendChild(item);

      });
    };

    /* ========================================
       PROTECTION DES TESTS RÉSEAU
    ======================================== */

    const updateNetworkControls = () => {

      const httpButton = getElement(
        "diag-http-test"
      );

      const speedButton = getElement(
        "diag-speed-test"
      );

      const consent = getElement(
        "diag-speed-consent"
      );

      const clearButton = getElement(
        "diag-speed-history-clear"
      );

      if (httpButton) {
        httpButton.disabled = activeNetworkTest;
      }

      if (consent) {
        consent.disabled = activeNetworkTest;
      }

      if (speedButton) {
        speedButton.disabled =
          activeNetworkTest || !consent?.checked;
      }

      if (clearButton) {
        clearButton.disabled = activeNetworkTest;
      }
    };

    const getNetworkTarget = path => {

      const target = new URL(
        path,
        document.baseURI
      );

      if (
        target.origin !== window.location.origin
      ) {
        throw new Error(
          "Origine non autorisée."
        );
      }

      if (
        target.protocol !== "https:" &&
        target.protocol !== "http:"
      ) {
        throw new Error(
          "Protocole non autorisé."
        );
      }

      return target;
    };

    const secureFetch = async (
      target,
      signal
    ) => {

      const response = await fetch(
        target.href,
        {
          method: "GET",
          cache: "no-store",
          credentials: "omit",
          redirect: "error",
          mode: "same-origin",
          signal
        }
      );

      if (!response.ok) {
        throw new Error(
          `Réponse HTTP ${response.status}`
        );
      }

      if (
        response.redirected ||
        new URL(response.url).origin !==
          window.location.origin
      ) {
        throw new Error(
          "Destination non autorisée."
        );
      }

      return response;
    };

    /* ========================================
       TEST DE LATENCE HTTP
    ======================================== */

    const runHttpLatencyTest = async () => {

      if (activeNetworkTest) return;

      const result = getElement(
        "diag-http-latency"
      );

      const status = getElement(
        "diag-http-status"
      );

      if (!result || !status) return;

      if (!navigator.onLine) {

        result.textContent = "Indisponible";

        status.textContent =
          "Aucune connexion Internet détectée.";

        return;
      }

      activeNetworkTest = true;

      updateNetworkControls();

      result.textContent =
        "Mesure en cours...";

      status.textContent =
        "Exécution de trois requêtes HTTP.";

      const controller = new AbortController();

      let timedOut = false;

      const timeout = setTimeout(() => {

        timedOut = true;

        controller.abort();

      }, HTTP_TIMEOUT);

      try {

        const target = getNetworkTarget(
          "../assets/images/favicon.svg"
        );

        const samples = [];

        for (let i = 0; i < 3; i += 1) {

          target.searchParams.set(
            "diagnostic",
            `${Date.now()}-${i}`
          );

          const start = performance.now();

          const response = await secureFetch(
            target,
            controller.signal
          );

          samples.push(
            performance.now() - start
          );

          await response.body?.cancel();
        }

        if (controller.signal.aborted) {
          throw new Error(
            "Test interrompu."
          );
        }

        const average = samples.reduce(
          (total, value) => total + value,
          0
        ) / samples.length;

        result.textContent =
          `${Math.round(average)} ms`;

        const saved =
          saveLatencyHistory(average);

        status.textContent =
          "Moyenne de trois requêtes HTTP vers le serveur TAKOUBAKOY LAB.";

        if (!saved) {
          status.textContent +=
            " L'historique n'a pas pu être sauvegardé.";
        }

        renderNetworkDashboard();

      } catch (error) {

        result.textContent =
          "Échec du test";

        status.textContent = timedOut
          ? "Test interrompu : délai de 15 secondes dépassé."
          : "Impossible de mesurer la latence HTTP. Vérifiez la connexion et réessayez.";

      } finally {

        clearTimeout(timeout);

        controller.abort();

        activeNetworkTest = false;

        updateNetworkControls();
      }
    };

    /* ========================================
       QUALITÉ INDICATIVE DU DÉBIT
    ======================================== */

    const getSpeedQuality = speed => {

      if (speed < 5) {
        return "Connexion limitée";
      }

      if (speed < 25) {
        return "Connexion modérée";
      }

      return "Connexion rapide";
    };

    /* ========================================
       TEST DE DÉBIT INTERNET
    ======================================== */

    const runSpeedTest = async () => {

      if (activeNetworkTest) return;

      const consent = getElement(
        "diag-speed-consent"
      );

      const result = getElement(
        "diag-speed-result"
      );

      const status = getElement(
        "diag-speed-status"
      );

      const quality = getElement(
        "diag-speed-quality"
      );

      if (!consent || !result || !status) {
        return;
      }

      if (!consent.checked) {

        status.textContent =
          "Autorisation nécessaire avant le test.";

        return;
      }

      if (!navigator.onLine) {

        result.textContent = "Indisponible";

        status.textContent =
          "Aucune connexion Internet détectée.";

        setValue(
          "diag-speed-quality",
          "Évaluation indisponible."
        );

        return;
      }

      activeNetworkTest = true;

      updateNetworkControls();

      result.textContent =
        "Mesure en cours...";

      status.textContent =
        "Téléchargement sécurisé du fichier de test...";

      if (quality) {

        quality.textContent =
          "Évaluation en cours...";
      }

      const controller = new AbortController();

      let timedOut = false;

      let limitExceeded = false;

      let reader = null;

      let transferred = 0;

      const timeout = setTimeout(() => {

        timedOut = true;

        controller.abort();

      }, SPEED_TIMEOUT);

      try {

        const target = getNetworkTarget(
          "../assets/images/og-takoubakoy-lab.png"
        );

        target.searchParams.set(
          "speed-test",
          Date.now()
        );

        const start = performance.now();

        const response = await secureFetch(
          target,
          controller.signal
        );

        const contentLength =
          response.headers.get("content-length");

        if (
          contentLength !== null &&
          Number(contentLength) > MAX_BYTES
        ) {

          limitExceeded = true;

          controller.abort();

          throw new Error(
            "Fichier de test trop volumineux."
          );
        }

        if (!response.body) {

          throw new Error(
            "Flux de téléchargement indisponible."
          );
        }

        reader = response.body.getReader();

        while (true) {

          const { done, value } =
            await reader.read();

          if (done) break;

          if (
            transferred + value.byteLength >
              MAX_BYTES
          ) {

            limitExceeded = true;

            controller.abort();

            throw new Error(
              "Limite de lecture dépassée."
            );
          }

          transferred += value.byteLength;
        }

        if (controller.signal.aborted) {

          throw new Error(
            "Téléchargement interrompu."
          );
        }

        const duration =
          (performance.now() - start) / 1000;

        if (
          transferred <= 0 ||
          duration <= 0
        ) {

          throw new Error(
            "Mesure invalide."
          );
        }

        const speed =
          (transferred * 8) /
          duration /
          1000000;

        if (!Number.isFinite(speed)) {

          throw new Error(
            "Résultat invalide."
          );
        }

        result.textContent =
          `${speed.toFixed(2)} Mbit/s`;

        status.textContent =
          `Test terminé : ${(transferred / 1000000).toFixed(3)} Mo transférés en ${duration.toFixed(2)} secondes.`;

        if (quality) {

          quality.textContent =
            getSpeedQuality(speed);
        }

        const saved = saveSpeedHistory(
          speed,
          transferred
        );

        if (!saved) {

          status.textContent +=
            " L'historique n'a pas pu être sauvegardé.";
        }

        renderSpeedHistory();

        renderNetworkDashboard();

      } catch (error) {

        result.textContent =
          "Échec du test";

        if (quality) {

          quality.textContent =
            "Évaluation indisponible.";
        }

        if (timedOut) {

          status.textContent =
            "Test interrompu : délai de 20 secondes dépassé.";

        } else if (limitExceeded) {

          status.textContent =
            "Test interrompu : limite de lecture de 1 Mo dépassée.";

        } else {

          status.textContent =
            "Le téléchargement n'a pas pu être mesuré. Vérifiez la connexion et réessayez.";
        }

      } finally {

        clearTimeout(timeout);

        controller.abort();

        if (reader) {

          try {
            reader.releaseLock();
          } catch (error) {
            // Le flux est déjà fermé.
          }
        }

        activeNetworkTest = false;

        updateNetworkControls();
      }
    };

    /* ========================================
       EXPORTATION DU RAPPORT
    ======================================== */

    const exportReport = () => {

      const info = getInfo();

      const network = info.network || {};

      const graphics = info.graphics || {};

      const screen = info.screen || {};

      const speedHistory =
        readSpeedHistory();

      const latencyHistory =
        readLatencyHistory();

      const speedLines = speedHistory.length
        ? speedHistory.map(
            (item, index) =>
              `${index + 1}. ` +
              `${item.speed.toFixed(2)} Mbit/s — ` +
              `${(item.bytes / 1000000).toFixed(3)} Mo — ` +
              `${new Date(item.date).toLocaleString("fr-FR")}`
          ).join("\n")
        : "Aucun test enregistré.";

      const latencyLines = latencyHistory.length
        ? latencyHistory.map(
            (item, index) =>
              `${index + 1}. ` +
              `${item.latency.toFixed(1)} ms — ` +
              `${new Date(item.date).toLocaleString("fr-FR")}`
          ).join("\n")
        : "Aucun test enregistré.";

      const report = [

        "TAKOUBAKOY LAB",

        "RAPPORT DE DIAGNOSTIC SYSTÈME",

        "========================================",

        "",

        `Version du module : ${VERSION}`,

        `Date du rapport : ${new Date().toLocaleString("fr-FR")}`,

        "",

        "1. NAVIGATEUR",

        `Navigateur : ${getBrowserName(info.userAgent)}`,

        `User-Agent : ${formatValue(info.userAgent)}`,

        `Plateforme : ${formatValue(info.platform)}`,

        `Langue : ${formatValue(info.language)}`,

        "",

        "2. PROCESSEUR ET MÉMOIRE",

        `Processeurs logiques : ${formatValue(info.cores)}`,

        `Mémoire exposée : ${
          typeof info.memory === "number"
            ? `${info.memory} Go (estimation)`
            : formatValue(info.memory)
        }`,

        "",

        "3. AFFICHAGE",

        `Résolution : ${
          Number.isFinite(screen.width) &&
          Number.isFinite(screen.height)
            ? `${screen.width} × ${screen.height} pixels`
            : "Non disponible"
        }`,

        `Densité de pixels : ${
          Number.isFinite(screen.pixelRatio)
            ? `${screen.pixelRatio}x`
            : "Non disponible"
        }`,

        "",

        "4. CONNEXION RÉSEAU",

        `État : ${info.online ? "Connecté" : "Hors ligne"}`,

        `Type : ${formatValue(network.type)}`,

        `Profil : ${formatValue(network.effectiveType)}`,

        `Débit descendant estimé : ${
          Number.isFinite(network.downlink)
            ? `${network.downlink} Mbit/s`
            : "Non disponible"
        }`,

        `Latence estimée : ${
          Number.isFinite(network.rtt)
            ? `${network.rtt} ms`
            : "Non disponible"
        }`,

        `Économie de données : ${formatBoolean(network.saveData)}`,

        "",

        "5. GRAPHIQUE ET WEBGL",

        `WebGL : ${graphics.available ? "Disponible" : "Non disponible"}`,

        `Version : ${formatValue(graphics.version)}`,

        `Fabricant : ${formatValue(graphics.vendor)}`,

        `Processeur graphique : ${formatValue(graphics.renderer)}`,

        "",

        "6. HISTORIQUE DES TESTS DE DÉBIT",

        speedLines,

        "",

        "7. HISTORIQUE DES TESTS DE LATENCE HTTP",

        latencyLines,

        "",

        "========================================",

        "Rapport généré localement par TAKOUBAKOY LAB.",

        "Le contenu de ce rapport n'est pas transmis au serveur par la fonction d'export.",

        "Les tests réseau effectuent des requêtes vers le serveur du site."

      ].join("\n");

      const blob = new Blob(
        [report],
        {
          type: "text/plain;charset=utf-8"
        }
      );

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download =
        "takoubakoy-lab-diagnostic.txt";

      document.body.appendChild(link);

      link.click();

      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    };

    /* ========================================
       ÉVÉNEMENTS ET COMMANDES
    ======================================== */

    const refreshButton = getElement(
      "diag-refresh"
    );

    refreshButton?.addEventListener(
      "click",
      updateDiagnostic
    );

    const exportButton = getElement(
      "diag-export"
    );

    exportButton?.addEventListener(
      "click",
      exportReport
    );

    const httpButton = getElement(
      "diag-http-test"
    );

    httpButton?.addEventListener(
      "click",
      runHttpLatencyTest
    );

    const speedConsent = getElement(
      "diag-speed-consent"
    );

    speedConsent?.addEventListener(
      "change",
      updateNetworkControls
    );

    const speedButton = getElement(
      "diag-speed-test"
    );

    speedButton?.addEventListener(
      "click",
      runSpeedTest
    );

    const clearHistoryButton = getElement(
      "diag-speed-history-clear"
    );

    clearHistoryButton?.addEventListener(
      "click",
      () => {

        if (activeNetworkTest) return;

        try {

          localStorage.removeItem(
            HISTORY_KEY
          );

          localStorage.removeItem(
            LATENCY_HISTORY_KEY
          );

        } catch (error) {

          window.alert(
            "Impossible d'effacer les historiques locaux."
          );
        }

        renderSpeedHistory();

        renderNetworkDashboard();
      }
    );

    /* ========================================
       INITIALISATION
    ======================================== */

    updateDiagnostic();

    renderSpeedHistory();

    renderNetworkDashboard();

    updateNetworkControls();

  };

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initSystemDiagnostic,
      { once: true }
    );

  } else {

    initSystemDiagnostic();
  }

})();