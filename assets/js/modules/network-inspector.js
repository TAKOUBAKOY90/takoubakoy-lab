/* ========================================
   TAKOUBAKOY LAB — Network Inspector
   Module : Analyse des adresses réseau
   Version : 0.1.0
   Local Network Address Analysis
======================================== */

(() => {
  "use strict";

  const initNetworkInspector = () => {

    const root = document.getElementById(
      "network-inspector"
    );

    if (!root) return;

    const VERSION = "0.1.0";

    const MAX_INPUT_LENGTH = 4096;

    const MAX_DISPLAYED_PARAMETERS = 50;

    const state = {
      url: null,
      ip: null
    };

    /* ========================================
       UTILITAIRES
    ======================================== */

    const getElement = id => {

      const element = document.getElementById(id);

      return element && root.contains(element)
        ? element
        : null;
    };

    const setValue = (id, value) => {

      const element = getElement(id);

      if (element) {

        element.textContent =
          String(value ?? "Non disponible");
      }
    };

    const setHidden = (id, hidden) => {

      const element = getElement(id);

      if (element) {
        element.hidden = hidden;
      }
    };

    const readInput = id => {

      return String(
        getElement(id)?.value || ""
      );
    };

    const validateLength = value => {

      if (value.length > MAX_INPUT_LENGTH) {

        throw new Error(
          "La saisie dépasse la limite de 4096 caractères."
        );
      }
    };

    const updateExportControl = () => {

      const button = getElement(
        "ni-export"
      );

      if (button) {

        button.disabled =
          !state.url && !state.ip;
      }
    };

    /* ========================================
       ANALYSE IPV4
    ======================================== */

    const parseIPv4 = value => {

      const parts = value.split(".");

      if (parts.length !== 4) {
        return null;
      }

      const valid = parts.every(part => {

        if (!/^(0|[1-9]\d{0,2})$/.test(part)) {
          return false;
        }

        const number = Number(part);

        return number >= 0 &&
          number <= 255;
      });

      if (!valid) return null;

      return parts.map(Number);
    };

    const classifyIPv4 = octets => {

      const [a, b, c, d] = octets;

      if (
        a === 0 &&
        b === 0 &&
        c === 0 &&
        d === 0
      ) {

        return "Adresse non spécifiée";
      }

      if (
        a === 255 &&
        b === 255 &&
        c === 255 &&
        d === 255
      ) {

        return "Adresse de diffusion limitée";
      }

      if (a === 127) {

        return "Boucle locale";
      }

      if (
        a === 10 ||

        (
          a === 172 &&
          b >= 16 &&
          b <= 31
        ) ||

        (
          a === 192 &&
          b === 168
        )
      ) {

        return "Adresse privée IPv4";
      }

      if (
        a === 169 &&
        b === 254
      ) {

        return "Adresse de liaison locale";
      }

      if (
        a === 100 &&
        b >= 64 &&
        b <= 127
      ) {

        return "Espace d'adressage partagé";
      }

      if (
        a >= 224 &&
        a <= 239
      ) {

        return "Adresse multicast IPv4";
      }

      if (
        (
          a === 192 &&
          b === 0 &&
          c === 2
        ) ||

        (
          a === 198 &&
          b === 51 &&
          c === 100
        ) ||

        (
          a === 203 &&
          b === 0 &&
          c === 113
        )
      ) {

        return "Adresse réservée à la documentation";
      }

      return "Autre adresse IPv4 — portée non déterminée";
    };

    /* ========================================
       ANALYSE IPV6
    ======================================== */

    const parseIPv6 = value => {

      let address = value.trim();

      if (
        address.startsWith("[") &&
        address.endsWith("]")
      ) {

        address = address.slice(
          1,
          -1
        );
      }

      if (!address.includes(":")) {
        return null;
      }

      if (!/^[0-9a-f:.]+$/i.test(address)) {
        return null;
      }

      try {

        const parsed = new URL(
          `http://[${address}]/`
        );

        const hostname = parsed.hostname;

        if (
          !hostname.startsWith("[") ||
          !hostname.endsWith("]")
        ) {

          return null;
        }

        return hostname
          .slice(1, -1)
          .toLowerCase();

      } catch (error) {

        return null;
      }
    };

    const classifyIPv6 = address => {

      if (address === "::") {

        return "Adresse non spécifiée";
      }

      if (address === "::1") {

        return "Boucle locale";
      }

      if (address.startsWith("::ffff:")) {

        return "Adresse IPv4 représentée en IPv6";
      }

      const firstGroup = parseInt(
        address.split(":")[0] || "0",
        16
      );

      if (
        (firstGroup & 0xfe00) === 0xfc00
      ) {

        return "Adresse locale unique — ULA";
      }

      if (
        (firstGroup & 0xffc0) === 0xfe80
      ) {

        return "Adresse de liaison locale";
      }

      if (
        (firstGroup & 0xff00) === 0xff00
      ) {

        return "Adresse multicast IPv6";
      }

      const groups = address.split(":");

      if (
        groups[0] === "2001" &&
        groups[1] === "db8"
      ) {

        return "Adresse réservée à la documentation";
      }

      return "Autre adresse IPv6 — portée non déterminée";
    };

    /* ========================================
       ANALYSE GÉNÉRALE D'UNE ADRESSE IP
    ======================================== */

    const inspectIPAddress = input => {

      validateLength(input);

      const address = input.trim();

      if (!address) {

        throw new Error(
          "Saisissez une adresse IPv4 ou IPv6."
        );
      }

      const ipv4 = parseIPv4(address);

      if (ipv4) {

        return {

          version: "IPv4",

          normalized: ipv4.join("."),

          scope: classifyIPv4(ipv4)
        };
      }

      const ipv6 = parseIPv6(address);

      if (ipv6) {

        return {

          version: "IPv6",

          normalized: ipv6,

          scope: classifyIPv6(ipv6)
        };
      }

      throw new Error(
        "Adresse IPv4 ou IPv6 non reconnue. Les préfixes CIDR et identifiants de zone ne sont pas pris en charge."
      );
    };

    /* ========================================
       ANALYSE DU NOM D'HÔTE
    ======================================== */

    const inspectHostname = hostname => {

      const ipv4 = parseIPv4(hostname);

      if (ipv4) {

        return "Adresse IPv4";
      }

      if (parseIPv6(hostname)) {

        return "Adresse IPv6";
      }

      if (hostname === "localhost") {

        return "Nom d'hôte local";
      }

      const domain = hostname.replace(
        /\.$/,
        ""
      );

      if (
        domain.length === 0 ||
        domain.length > 253
      ) {

        return "Nom d'hôte non conforme au format DNS usuel";
      }

      const labels = domain.split(".");

      const valid = labels.every(label => {

        return (
          label.length >= 1 &&
          label.length <= 63 &&
          /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)
        );
      });

      if (!valid) {

        return "Nom d'hôte non conforme au format DNS usuel";
      }

      if (labels.length === 1) {

        return "Nom d'hôte simple";
      }

      return "Nom de domaine";
    };

    /* ========================================
       ANALYSE D'UNE URL
    ======================================== */

    const inspectURL = input => {

      validateLength(input);

      const value = input.trim();

      if (!value) {

        throw new Error(
          "Saisissez une URL à analyser."
        );
      }

      if (!/^https?:\/\//i.test(value)) {

        throw new Error(
          "Utilisez une URL complète commençant par http:// ou https://."
        );
      }

      if (/[\u0000-\u0020\u007f\\]/.test(value)) {

        throw new Error(
          "L'URL contient des espaces ou caractères non autorisés."
        );
      }

      const authority = value
        .slice(value.indexOf("://") + 3)
        .split(/[/?#]/)[0];

      if (!authority) {

        throw new Error(
          "Le nom d'hôte est manquant."
        );
      }

      if (authority.includes("@")) {

        throw new Error(
          "Les URL contenant des identifiants ne sont pas acceptées."
        );
      }

      let url;

      try {

        url = new URL(value);

      } catch (error) {

        throw new Error(
          "L'adresse URL n'a pas pu être interprétée."
        );
      }

      if (
        url.protocol !== "http:" &&
        url.protocol !== "https:"
      ) {

        throw new Error(
          "Seuls HTTP et HTTPS sont pris en charge."
        );
      }

      if (url.username || url.password) {

        throw new Error(
          "Les URL contenant des identifiants ne sont pas acceptées."
        );
      }

      const standardPort =
        url.protocol === "https:"
          ? "443"
          : "80";

      const parameters = Array.from(
        url.searchParams.entries()
      );

      const hostname = url.hostname;

      const hostType = inspectHostname(
        hostname
      );

      return {

        protocol: url.protocol
          .replace(":", "")
          .toUpperCase(),

        hostname,

        hostType,

        port: url.port || standardPort,

        standardPort: !url.port,

        pathname: url.pathname,

        parameters,

        parameterCount: parameters.length,

        hasFragment: value.includes("#")
      };
    };

    /* ========================================
       AFFICHAGE DES PARAMÈTRES
    ======================================== */

    const renderParameters = parameters => {

      const list = getElement(
        "ni-url-parameters"
      );

      if (!list) return;

      list.replaceChildren();

      if (!parameters.length) {

        const item = document.createElement("li");

        item.textContent =
          "Aucun paramètre détecté.";

        list.appendChild(item);

        return;
      }

      parameters
        .slice(0, MAX_DISPLAYED_PARAMETERS)
        .forEach(([name, value]) => {

          const item = document.createElement("li");

          const label =
            name || "(nom vide)";

          const content =
            value || "(valeur vide)";

          item.textContent =
            `${label} = ${content}`;

          list.appendChild(item);

        });

      if (
        parameters.length >
        MAX_DISPLAYED_PARAMETERS
      ) {

        const item = document.createElement("li");

        item.textContent =
          `${parameters.length - MAX_DISPLAYED_PARAMETERS} paramètre(s) supplémentaire(s) non affiché(s).`;

        list.appendChild(item);
      }
    };

    /* ========================================
       RÉINITIALISATION DES RÉSULTATS
    ======================================== */

    const clearURLResult = () => {

      state.url = null;

      [
        "ni-url-protocol",
        "ni-url-host",
        "ni-url-host-type",
        "ni-url-port",
        "ni-url-path",
        "ni-url-query-count",
        "ni-url-fragment"
      ].forEach(id => {

        setValue(
          id,
          "Non disponible"
        );
      });

      getElement(
        "ni-url-parameters"
      )?.replaceChildren();

      setHidden(
        "ni-url-results",
        true
      );

      updateExportControl();
    };

    const clearIPResult = () => {

      state.ip = null;

      [
        "ni-ip-version",
        "ni-ip-normalized",
        "ni-ip-scope"
      ].forEach(id => {

        setValue(
          id,
          "Non disponible"
        );
      });

      setHidden(
        "ni-ip-results",
        true
      );

      updateExportControl();
    };

    /* ========================================
       COMMANDE D'ANALYSE URL
    ======================================== */

    const runURLAnalysis = () => {

      clearURLResult();

      try {

        const result = inspectURL(
          readInput("ni-url-input")
        );

        setValue(
          "ni-url-protocol",
          result.protocol
        );

        setValue(
          "ni-url-host",
          result.hostname
        );

        setValue(
          "ni-url-host-type",
          result.hostType
        );

        setValue(
          "ni-url-port",
          result.standardPort
            ? `${result.port} (standard)`
            : result.port
        );

        setValue(
          "ni-url-path",
          result.pathname
        );

        setValue(
          "ni-url-query-count",
          result.parameterCount
        );

        setValue(
          "ni-url-fragment",
          result.hasFragment
            ? "Présent"
            : "Absent"
        );

        renderParameters(
          result.parameters
        );

        /*
          Seules les métadonnées nécessaires au rapport
          sont conservées dans l'état applicatif.
        */

        state.url = {

          protocol: result.protocol,

          hostname: result.hostname,

          hostType: result.hostType,

          port: result.port,

          standardPort: result.standardPort,

          pathLength: result.pathname.length,

          parameterCount: result.parameterCount,

          hasFragment: result.hasFragment
        };

        setHidden(
          "ni-url-results",
          false
        );

        setValue(
          "ni-url-status",
          "Analyse syntaxique terminée. Aucune requête réseau effectuée vers cette adresse."
        );

      } catch (error) {

        setValue(
          "ni-url-status",
          error.message
        );
      }

      updateExportControl();
    };

    /* ========================================
       COMMANDE D'ANALYSE IP
    ======================================== */

    const runIPAnalysis = () => {

      clearIPResult();

      try {

        const result = inspectIPAddress(
          readInput("ni-ip-input")
        );

        state.ip = result;

        setValue(
          "ni-ip-version",
          result.version
        );

        setValue(
          "ni-ip-normalized",
          result.normalized
        );

        setValue(
          "ni-ip-scope",
          result.scope
        );

        setHidden(
          "ni-ip-results",
          false
        );

        setValue(
          "ni-ip-status",
          "Adresse reconnue. Analyse syntaxique terminée."
        );

      } catch (error) {

        setValue(
          "ni-ip-status",
          error.message
        );
      }

      updateExportControl();
    };

    /* ========================================
       ENCODAGE ET DÉCODAGE
    ======================================== */

    const runCodec = mode => {

      const input = readInput(
        "ni-codec-input"
      );

      const output = getElement(
        "ni-codec-output"
      );

      if (!output) return;

      output.value = "";

      try {

        validateLength(input);

        if (!input.length) {

          throw new Error(
            "Saisissez un composant d'URL."
          );
        }

        output.value = mode === "decode"
          ? decodeURIComponent(input)
          : encodeURIComponent(input);

        setValue(
          "ni-codec-status",
          mode === "decode"
            ? "Décodage terminé."
            : "Encodage terminé."
        );

      } catch (error) {

        setValue(
          "ni-codec-status",
          error instanceof URIError
            ? "Impossible de traiter cette chaîne : encodage invalide."
            : error.message
        );
      }
    };

    /* ========================================
       EXPORTATION DU RAPPORT
    ======================================== */

    const exportReport = () => {

      if (!state.url && !state.ip) return;

      const url = state.url;

      const ip = state.ip;

      const urlLines = url
        ? [

            `Protocole : ${url.protocol}`,

            `Nom d'hôte : ${url.hostname}`,

            `Type d'hôte : ${url.hostType}`,

            `Port : ${url.port}`,

            `Port standard : ${url.standardPort ? "Oui" : "Non"}`,

            `Longueur du chemin : ${url.pathLength} caractères`,

            `Nombre de paramètres : ${url.parameterCount}`,

            `Fragment : ${url.hasFragment ? "Présent" : "Absent"}`

          ]
        : [
            "Aucune URL analysée."
          ];

      const ipLines = ip
        ? [

            `Version : ${ip.version}`,

            `Adresse normalisée : ${ip.normalized}`,

            `Catégorie : ${ip.scope}`

          ]
        : [
            "Aucune adresse IP analysée."
          ];

      const report = [

        "TAKOUBAKOY LAB",

        "RAPPORT NETWORK INSPECTOR",

        "========================================",

        "",

        `Version du module : ${VERSION}`,

        `Date du rapport : ${new Date().toLocaleString("fr-FR")}`,

        "",

        "1. ANALYSE URL",

        ...urlLines,

        "",

        "2. ANALYSE IP",

        ...ipLines,

        "",

        "3. INFORMATIONS ET LIMITES",

        "",

        "L'analyse porte uniquement sur la structure des adresses saisies.",

        "Aucune résolution DNS, vérification de disponibilité ou analyse de port distant n'a été effectuée.",

        "Les catégories d'adresses IP ne garantissent pas leur accessibilité ou leur routage.",

        "Les chemins, noms et valeurs des paramètres, fragments et résultats d'encodage ne sont pas inclus dans le rapport.",

        "Le rapport peut contenir des noms d'hôtes et adresses IP sensibles.",

        "Vérifiez son contenu avant de le partager.",

        "",

        "========================================",

        "Rapport généré localement par TAKOUBAKOY LAB.",

        "Digital Independence"

      ].join("\n");

      const blob = new Blob(
        [report],
        {
          type: "text/plain;charset=utf-8"
        }
      );

      const urlObject =
        URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = urlObject;

      link.download =
        "takoubakoy-network-inspector.txt";

      document.body.appendChild(link);

      link.click();

      link.remove();

      setTimeout(() => {

        URL.revokeObjectURL(
          urlObject
        );

      }, 1000);
    };

    /* ========================================
       RÉINITIALISATION GÉNÉRALE
    ======================================== */

    const resetInspector = () => {

      [
        "ni-url-input",
        "ni-ip-input",
        "ni-codec-input",
        "ni-codec-output"
      ].forEach(id => {

        const element = getElement(id);

        if (element) {

          element.value = "";
        }
      });

      clearURLResult();

      clearIPResult();

      setValue(
        "ni-url-status",
        "En attente d'une adresse URL."
      );

      setValue(
        "ni-ip-status",
        "En attente d'une adresse IP."
      );

      setValue(
        "ni-codec-status",
        "En attente d'une chaîne à traiter."
      );

      updateExportControl();
    };

    /* ========================================
       ÉVÉNEMENTS
    ======================================== */

    getElement(
      "ni-url-form"
    )?.addEventListener(
      "submit",
      event => {

        event.preventDefault();

        runURLAnalysis();
      }
    );

    getElement(
      "ni-ip-form"
    )?.addEventListener(
      "submit",
      event => {

        event.preventDefault();

        runIPAnalysis();
      }
    );

    getElement(
      "ni-codec-form"
    )?.addEventListener(
      "submit",
      event => {

        event.preventDefault();

        runCodec("encode");
      }
    );

    getElement(
      "ni-codec-decode"
    )?.addEventListener(
      "click",
      () => {

        runCodec("decode");
      }
    );

    getElement(
      "ni-export"
    )?.addEventListener(
      "click",
      exportReport
    );

    getElement(
      "ni-reset"
    )?.addEventListener(
      "click",
      resetInspector
    );

    /*
      Invalidation des résultats lorsque
      l'utilisateur modifie une saisie.
    */

    getElement(
      "ni-url-input"
    )?.addEventListener(
      "input",
      () => {

        clearURLResult();

        setValue(
          "ni-url-status",
          "Saisie modifiée. Relancez l'analyse."
        );
      }
    );

    getElement(
      "ni-ip-input"
    )?.addEventListener(
      "input",
      () => {

        clearIPResult();

        setValue(
          "ni-ip-status",
          "Saisie modifiée. Relancez l'analyse."
        );
      }
    );

    getElement(
      "ni-codec-input"
    )?.addEventListener(
      "input",
      () => {

        const output = getElement(
          "ni-codec-output"
        );

        if (output) {

          output.value = "";
        }

        setValue(
          "ni-codec-status",
          "Chaîne modifiée."
        );
      }
    );

    /* ========================================
       INITIALISATION
    ======================================== */

    setValue(
      "ni-version",
      VERSION
    );

    resetInspector();

  };

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initNetworkInspector,
      { once: true }
    );

  } else {

    initNetworkInspector();
  }

})();