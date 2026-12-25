/* ========================================
   TAKOUBAKOY LAB — System Diagnostic
   Module : Diagnostic environnement
   Version : 1.8.0
   Responsive Network Dashboard
======================================== */

(() => {
  "use strict";

  const initSystemDiagnostic = () => {

    const getInfo = window.TAKOUBAKOY?.getBrowserInfo;

    if (typeof getInfo !== "function") return;

    const VERSION = "1.8.0";

    const HISTORY_KEY = "takoubakoy_speed_history";
    const LATENCY_HISTORY_KEY = "takoubakoy_latency_history";

    const MAX_HISTORY = 3;
    const MAX_BYTES = 1000000;

    const HTTP_TIMEOUT = 15000;
    const SPEED_TIMEOUT = 20000;

    let activeNetworkTest = false;
    let chartFrame = null;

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

    const formatNumber = (value, digits = 2) => {

      if (!Number.isFinite(value)) {
        return "Non disponible";
      }

      return value.toLocaleString("fr-FR", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
      });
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

    const getNetworkType = type => {

      const types = {
        bluetooth: "Bluetooth",
        cellular: "Réseau mobile",
        ethernet: "Ethernet",
        wifi: "Wi-Fi",
        wimax: "WiMAX",
        none: "Aucune connexion",
        other: "Autre connexion",
        unknown: "Non déterminé"
      };

      if (!type) return "Non disponible";

      return Object.prototype.hasOwnProperty.call(
        types,
        type
      )
        ? types[type]
        : String(type);
    };

    const getNetworkProfile = profile => {

      if (!profile) return "Non disponible";

      return String(profile).toUpperCase();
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

    const saveHistory = (key, history, entry) => {

      try {

        const entries = [
          {
            ...entry,
            date: new Date().toISOString()
          },
          ...history
        ].slice(0, MAX_HISTORY);

        localStorage.setItem(
          key,
          JSON.stringify(entries)
        );

        return true;

      } catch (error) {

        return false;
      }
    };

    const saveSpeedHistory = (speed, bytes) => {

      return saveHistory(
        HISTORY_KEY,
        readSpeedHistory(),
        { speed, bytes }
      );
    };

    const saveLatencyHistory = latency => {

      return saveHistory(
        LATENCY_HISTORY_KEY,
        readLatencyHistory(),
        { latency }
      );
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
        Number.isFinite(info.memory)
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
          ? `${formatNumber(screen.pixelRatio, 2)}×`
          : "Non disponible"
      );

      setValue(
        "diag-online",
        info.online ? "Connecté" : "Hors ligne"
      );

      setValue(
        "diag-network-type",
        getNetworkType(network.type)
      );

      setValue(
        "diag-network-profile",
        getNetworkProfile(network.effectiveType)
      );

      setValue(
        "diag-network-downlink",
        Number.isFinite(network.downlink)
          ? `${formatNumber(network.downlink, 1)} Mbit/s (estimation)`
          : "Non disponible"
      );

      setValue(
        "diag-network-rtt",
        Number.isFinite(network.rtt)
          ? `${network.rtt} ms (estimation du navigateur)`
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
       CALCUL DES STATISTIQUES
    ======================================== */

    const calculateStatistics = values => {

      if (!values.length) return null;

      return {
        latest: values[0],

        minimum: Math.min(...values),

        maximum: Math.max(...values),

        average: values.reduce(
          (sum, value) => sum + value,
          0
        ) / values.length
      };
    };

    const renderStatistics = () => {

      const speedStats = calculateStatistics(
        readSpeedHistory().map(
          item => item.speed
        )
      );

      const latencyStats = calculateStatistics(
        readLatencyHistory().map(
          item => item.latency
        )
      );

      setValue(
        "diag-speed-latest",
        speedStats
          ? `${formatNumber(speedStats.latest)} Mbit/s`
          : "Non disponible"
      );

      setValue(
        "diag-speed-average",
        speedStats
          ? `${formatNumber(speedStats.average)} Mbit/s`
          : "Non disponible"
      );

      setValue(
        "diag-speed-best",
        speedStats
          ? `${formatNumber(speedStats.maximum)} Mbit/s`
          : "Non disponible"
      );

      setValue(
        "diag-latency-min",
        latencyStats
          ? `${formatNumber(latencyStats.minimum, 1)} ms`
          : "Non disponible"
      );

      setValue(
        "diag-latency-average",
        latencyStats
          ? `${formatNumber(latencyStats.average, 1)} ms`
          : "Non disponible"
      );

      setValue(
        "diag-latency-max",
        latencyStats
          ? `${formatNumber(latencyStats.maximum, 1)} ms`
          : "Non disponible"
      );

      const latencyDetails = getElement(
        "diag-latency-details"
      );

      if (latencyDetails) {
        latencyDetails.hidden = false;
      }
    };

    /* ========================================
       GRAPHIQUES RESPONSIVE
    ======================================== */

    const drawChart = (
      canvasId,
      values,
      unit,
      color
    ) => {

      const canvas = getElement(canvasId);

      if (!canvas) return;

      const description = values.length
        ? values.map(
            (value, index) =>
              `Test ${index + 1} : ` +
              `${formatNumber(value, 1)} ${unit}`
          ).join(" ; ")
        : "Aucune mesure disponible";

      canvas.setAttribute(
        "aria-label",
        description
      );

      const width = Math.floor(
        canvas.getBoundingClientRect().width
      );

      if (width < 100) return;

      const height = 220;

      const ratio = Math.min(
        Math.max(window.devicePixelRatio || 1, 1),
        3
      );

      canvas.style.height = `${height}px`;

      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);

      const context = canvas.getContext("2d");

      if (!context) return;

      context.setTransform(
        canvas.width / width,
        0,
        0,
        canvas.height / height,
        0,
        0
      );

      context.clearRect(
        0,
        0,
        width,
        height
      );

      const left = 44;
      const right = 18;
      const top = 38;
      const bottom = 38;

      const plotWidth =
        width - left - right;

      const plotHeight =
        height - top - bottom;

      const baseline =
        height - bottom;

      context.font = "12px Arial";
      context.fillStyle = "#a3afc2";

      context.textAlign = "left";

      context.fillText(
        unit,
        5,
        15
      );

      context.strokeStyle = "#344054";
      context.lineWidth = 1;

      context.beginPath();

      context.moveTo(left, top);
      context.lineTo(left, baseline);
      context.lineTo(width - right, baseline);

      context.stroke();

      /* État vide */

      if (!values.length) {

        context.textAlign = "center";

        context.fillText(
          "Aucune mesure disponible",
          width / 2,
          height / 2,
          width - 18
        );

        return;
      }

      /* Échelle verticale */

      const maximum = Math.max(
        ...values,
        1
      );

      const magnitude = Math.pow(
        10,
        Math.floor(Math.log10(maximum))
      );

      const scaleMaximum =
        Math.ceil(maximum / magnitude) *
        magnitude;

      const ticks = [
        0,
        scaleMaximum / 2,
        scaleMaximum
      ];

      ticks.forEach(value => {

        const y =
          baseline -
          (value / scaleMaximum) *
          plotHeight;

        context.strokeStyle = "#293548";

        context.beginPath();

        context.moveTo(left, y);

        context.lineTo(
          width - right,
          y
        );

        context.stroke();

        context.font = "10px Arial";
        context.fillStyle = "#a3afc2";
        context.textAlign = "right";

        const label = formatNumber(
          value,
          Number.isInteger(value) ? 0 : 1
        );

        context.fillText(
          label,
          left - 6,
          y + 3,
          left - 9
        );

      });

      /* Positionnement des points */

      const inset = Math.min(
        16,
        plotWidth / 6
      );

      const usableWidth =
        plotWidth - inset * 2;

      const points = values.map(
        (value, index) => {

          const x = values.length === 1
            ? left + plotWidth / 2
            : left + inset +
              index * usableWidth /
              (values.length - 1);

          const y =
            baseline -
            (value / scaleMaximum) *
            plotHeight;

          return {
            x,
            y,
            value
          };
        }
      );

      /* Courbe */

      context.strokeStyle = color;
      context.lineWidth = 2.5;
      context.lineJoin = "round";
      context.lineCap = "round";

      context.beginPath();

      points.forEach((point, index) => {

        if (index === 0) {

          context.moveTo(
            point.x,
            point.y
          );

        } else {

          context.lineTo(
            point.x,
            point.y
          );
        }

      });

      context.stroke();

      /* Points et valeurs */

      points.forEach((point, index) => {

        context.fillStyle = color;

        context.beginPath();

        context.arc(
          point.x,
          point.y,
          4.5,
          0,
          Math.PI * 2
        );

        context.fill();

        context.font = "bold 12px Arial";
        context.fillStyle = "#f2f5fa";
        context.textAlign = "center";

        const label = formatNumber(
          point.value,
          1
        );

        const labelWidth =
          context.measureText(label).width;

        const labelX = Math.min(
          width - labelWidth / 2 - 4,
          Math.max(
            4 + labelWidth / 2,
            point.x
          )
        );

        context.fillText(
          label,
          labelX,
          Math.max(27, point.y - 12)
        );

        context.font = "11px Arial";
        context.fillStyle = "#a3afc2";

        context.fillText(
          `Test ${index + 1}`,
          point.x,
          height - 12
        );

      });
    };

    const renderCharts = () => {

      drawChart(
        "diag-speed-chart",
        readSpeedHistory()
          .slice()
          .reverse()
          .map(item => item.speed),
        "Mbit/s",
        "#2788f5"
      );

      drawChart(
        "diag-latency-chart",
        readLatencyHistory()
          .slice()
          .reverse()
          .map(item => item.latency),
        "ms",
        "#ed3548"
      );
    };

    const scheduleCharts = () => {

      if (chartFrame !== null) {
        window.cancelAnimationFrame(
          chartFrame
        );
      }

      chartFrame = window.requestAnimationFrame(
        () => {

          chartFrame = null;

          renderCharts();

        }
      );
    };

    const observeChartSize = () => {

      if (typeof ResizeObserver === "function") {

        const observer = new ResizeObserver(
          scheduleCharts
        );

        [
          "diag-speed-chart",
          "diag-latency-chart"
        ].forEach(id => {

          const canvas = getElement(id);

          if (canvas?.parentElement) {

            observer.observe(
              canvas.parentElement
            );
          }

        });

      } else {

        window.addEventListener(
          "resize",
          scheduleCharts
        );
      }
    };

    /* ========================================
       AFFICHAGE DES HISTORIQUES
    ======================================== */

    const renderHistoryList = (
      id,
      entries,
      formatter
    ) => {

      const list = getElement(id);

      if (!list) return;

      list.replaceChildren();

      if (!entries.length) {

        const item = document.createElement("li");

        item.textContent =
          "Aucun test enregistré.";

        list.appendChild(item);

        return;
      }

      entries.forEach(entry => {

        const item = document.createElement("li");

        item.textContent = formatter(entry);

        list.appendChild(item);

      });
    };

    const renderHistories = () => {

      renderHistoryList(
        "diag-speed-history",
        readSpeedHistory(),
        item =>
          `${new Date(item.date).toLocaleString("fr-FR")} — ` +
          `${formatNumber(item.speed)} Mbit/s — ` +
          `${formatNumber(item.bytes / 1000000, 3)} Mo`
      );

      renderHistoryList(
        "diag-latency-history",
        readLatencyHistory(),
        item =>
          `${new Date(item.date).toLocaleString("fr-FR")} — ` +
          `${formatNumber(item.latency, 1)} ms`
      );

      const latencyPanel = getElement(
        "diag-latency-history-panel"
      );

      if (latencyPanel) {
        latencyPanel.hidden = false;
      }
    };

    const renderNetworkDashboard = () => {

      renderStatistics();

      renderHistories();

      scheduleCharts();
    };

    /* ========================================
       PROTECTIONS RÉSEAU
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

        httpButton.disabled =
          activeNetworkTest;
      }

      if (consent) {

        consent.disabled =
          activeNetworkTest;
      }

      if (speedButton) {

        speedButton.disabled =
          activeNetworkTest ||
          !consent?.checked;
      }

      if (clearButton) {

        clearButton.disabled =
          activeNetworkTest;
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

    const createTestSession = duration => {

      const controller =
        new AbortController();

      const start = performance.now();

      let timedOut = false;

      const timeout = setTimeout(() => {

        timedOut = true;

        controller.abort();

      }, duration);

      activeNetworkTest = true;

      updateNetworkControls();

      return {

        signal: controller.signal,

        abort: () => {
          controller.abort();
        },

        timedOut: () => timedOut,

        check: () => {

          if (
            performance.now() - start >=
              duration
          ) {

            timedOut = true;

            controller.abort();
          }

          if (controller.signal.aborted) {

            throw new Error(
              "Test interrompu."
            );
          }
        },

        finish: () => {

          clearTimeout(timeout);

          controller.abort();

          activeNetworkTest = false;

          updateNetworkControls();
        }
      };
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

        result.textContent =
          "Indisponible";

        status.textContent =
          "Aucune connexion Internet détectée.";

        return;
      }

      const session = createTestSession(
        HTTP_TIMEOUT
      );

      result.textContent =
        "Mesure en cours...";

      status.textContent =
        "Exécution de trois requêtes HTTP.";

      try {

        const target = getNetworkTarget(
          "../assets/images/favicon.svg"
        );

        const samples = [];

        for (let i = 0; i < 3; i += 1) {

          session.check();

          target.searchParams.set(
            "diagnostic",
            `${Date.now()}-${i}`
          );

          const start = performance.now();

          const response = await secureFetch(
            target,
            session.signal
          );

          samples.push(
            performance.now() - start
          );

          await response.body?.cancel();

          session.check();
        }

        const average = samples.reduce(
          (sum, value) => sum + value,
          0
        ) / samples.length;

        result.textContent =
          `${formatNumber(average, 0)} ms`;

        const saved = saveLatencyHistory(
          average
        );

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

        status.textContent =
          session.timedOut()
            ? "Test interrompu : délai de 15 secondes dépassé."
            : "Impossible de mesurer la latence HTTP. Vérifiez la connexion et réessayez.";

      } finally {

        session.finish();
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

        result.textContent =
          "Indisponible";

        status.textContent =
          "Aucune connexion Internet détectée.";

        setValue(
          "diag-speed-quality",
          "Évaluation indisponible."
        );

        return;
      }

      const session = createTestSession(
        SPEED_TIMEOUT
      );

      result.textContent =
        "Mesure en cours...";

      status.textContent =
        "Téléchargement sécurisé du fichier de test...";

      if (quality) {

        quality.textContent =
          "Évaluation en cours...";
      }

      let reader = null;
      let transferred = 0;
      let limitExceeded = false;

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
          session.signal
        );

        session.check();

        const contentLength =
          response.headers.get("content-length");

        if (
          contentLength !== null &&
          Number(contentLength) > MAX_BYTES
        ) {

          limitExceeded = true;

          session.abort();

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

          session.check();

          const { done, value } =
            await reader.read();

          if (done) break;

          if (
            transferred + value.byteLength >
              MAX_BYTES
          ) {

            limitExceeded = true;

            session.abort();

            throw new Error(
              "Limite de lecture dépassée."
            );
          }

          transferred += value.byteLength;
        }

        session.check();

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
          `${formatNumber(speed)} Mbit/s`;

        status.textContent =
          `Test terminé : ${formatNumber(transferred / 1000000, 3)} Mo transférés en ${formatNumber(duration)} secondes.`;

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

        renderNetworkDashboard();

      } catch (error) {

        result.textContent =
          "Échec du test";

        if (quality) {

          quality.textContent =
            "Évaluation indisponible.";
        }

        if (session.timedOut()) {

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

        session.finish();

        if (reader) {

          try {

            reader.releaseLock();

          } catch (error) {
            // Le flux est déjà fermé.
          }
        }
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

      const speedStats = calculateStatistics(
        speedHistory.map(
          item => item.speed
        )
      );

      const latencyStats = calculateStatistics(
        latencyHistory.map(
          item => item.latency
        )
      );

      const speedLines = speedHistory.length
        ? speedHistory.map(
            (item, index) =>
              `${index + 1}. ` +
              `${formatNumber(item.speed)} Mbit/s — ` +
              `${formatNumber(item.bytes / 1000000, 3)} Mo — ` +
              `${new Date(item.date).toLocaleString("fr-FR")}`
          ).join("\n")
        : "Aucun test enregistré.";

      const latencyLines = latencyHistory.length
        ? latencyHistory.map(
            (item, index) =>
              `${index + 1}. ` +
              `${formatNumber(item.latency, 1)} ms — ` +
              `${new Date(item.date).toLocaleString("fr-FR")}`
          ).join("\n")
        : "Aucun test enregistré.";

      const speedSummary = speedStats
        ? [
            `Dernier débit : ${formatNumber(speedStats.latest)} Mbit/s`,
            `Débit moyen : ${formatNumber(speedStats.average)} Mbit/s`,
            `Meilleur débit : ${formatNumber(speedStats.maximum)} Mbit/s`
          ].join("\n")
        : "Aucune mesure disponible.";

      const latencySummary = latencyStats
        ? [
            `Dernière latence : ${formatNumber(latencyStats.latest, 1)} ms`,
            `Latence minimale : ${formatNumber(latencyStats.minimum, 1)} ms`,
            `Latence moyenne : ${formatNumber(latencyStats.average, 1)} ms`,
            `Latence maximale : ${formatNumber(latencyStats.maximum, 1)} ms`
          ].join("\n")
        : "Aucune mesure disponible.";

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
          Number.isFinite(info.memory)
            ? `${info.memory} Go (estimation)`
            : formatValue(info.memory)
        }`,

        "",

        "3. AFFICHAGE",

        `Résolution exposée : ${
          Number.isFinite(screen.width) &&
          Number.isFinite(screen.height)
            ? `${screen.width} × ${screen.height} pixels`
            : "Non disponible"
        }`,

        `Densité de pixels : ${
          Number.isFinite(screen.pixelRatio)
            ? `${formatNumber(screen.pixelRatio, 2)}×`
            : "Non disponible"
        }`,

        "",

        "4. CONNEXION RÉSEAU",

        `État : ${info.online ? "Connecté" : "Hors ligne"}`,

        `Type : ${getNetworkType(network.type)}`,

        `Profil estimé : ${getNetworkProfile(network.effectiveType)}`,

        `Débit descendant estimé : ${
          Number.isFinite(network.downlink)
            ? `${formatNumber(network.downlink, 1)} Mbit/s`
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

        "6. STATISTIQUES DE DÉBIT",

        speedSummary,

        "",

        "7. STATISTIQUES DE LATENCE HTTP",

        latencySummary,

        "",

        "8. HISTORIQUE DES TESTS DE DÉBIT",

        speedLines,

        "",

        "9. HISTORIQUE DES TESTS DE LATENCE HTTP",

        latencyLines,

        "",

        "========================================",

        "INFORMATIONS ET LIMITES",

        "",

        "Les informations système dépendent du navigateur.",

        "Une latence estimée de 0 ms ne signifie pas une absence de latence réseau.",

        "Les mesures réseau concernent le serveur du site.",

        "Les statistiques utilisent les trois dernières mesures conservées.",

        "",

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
       EFFACEMENT DES HISTORIQUES
    ======================================== */

    const clearHistories = () => {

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

      renderNetworkDashboard();
    };

    /* ========================================
       ÉVÉNEMENTS
    ======================================== */

    getElement(
      "diag-refresh"
    )?.addEventListener(
      "click",
      updateDiagnostic
    );

    getElement(
      "diag-export"
    )?.addEventListener(
      "click",
      exportReport
    );

    getElement(
      "diag-http-test"
    )?.addEventListener(
      "click",
      runHttpLatencyTest
    );

    getElement(
      "diag-speed-consent"
    )?.addEventListener(
      "change",
      updateNetworkControls
    );

    getElement(
      "diag-speed-test"
    )?.addEventListener(
      "click",
      runSpeedTest
    );

    getElement(
      "diag-speed-history-clear"
    )?.addEventListener(
      "click",
      clearHistories
    );

    /* ========================================
       INITIALISATION
    ======================================== */

    updateDiagnostic();

    renderNetworkDashboard();

    updateNetworkControls();

    observeChartSize();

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