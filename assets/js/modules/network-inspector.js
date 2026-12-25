/* ========================================
   TAKOUBAKOY LAB — Network Inspector
   Module : Analyse des adresses réseau
   Version : 0.2.0
   IPv4 Subnet Calculator
======================================== */

(() => {
  "use strict";

  const initNetworkInspector = () => {

    const root = document.getElementById(
      "network-inspector"
    );

    if (!root) return;

    const VERSION = "0.2.0";
    const MAX_INPUT_LENGTH = 4096;
    const MAX_DISPLAYED_PARAMETERS = 50;

    const state = {
      url: null,
      ip: null,
      subnet: null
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

    const formatNumber = value => {

      return value.toLocaleString("fr-FR");
    };

    const updateExportControl = () => {

      const button = getElement("ni-export");

      if (button) {

        button.disabled =
          !state.url &&
          !state.ip &&
          !state.subnet;
      }
    };

    /* ========================================
       ANALYSE IPV4
    ======================================== */

    const parseIPv4 = value => {

      const parts = value.split(".");

      return parts.length === 4 &&
        parts.every(part =>
          /^(0|[1-9]\d{0,2})$/.test(part) &&
          Number(part) <= 255
        )
        ? parts.map(Number)
        : null;
    };

    const classifyIPv4 = octets => {

      const [a, b, c, d] = octets;

      if (
        a === 0 && b === 0 &&
        c === 0 && d === 0
      ) {
        return "Adresse non spécifiée";
      }

      if (
        a === 255 && b === 255 &&
        c === 255 && d === 255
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

      if (a === 169 && b === 254) {
        return "Adresse de liaison locale";
      }

      if (
        a === 100 &&
        b >= 64 &&
        b <= 127
      ) {
        return "Espace d'adressage partagé";
      }

      if (a >= 224 && a <= 239) {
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

        address = address.slice(1, -1);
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
        "Adresse IPv4 ou IPv6 non reconnue. Les préfixes CIDR et identifiants de zone ne sont pas pris en charge dans IP Inspector."
      );
    };

    /* ========================================
       ANALYSE DU NOM D'HÔTE
    ======================================== */

    const inspectHostname = hostname => {

      if (parseIPv4(hostname)) {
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

      const valid = labels.every(label =>

        label.length >= 1 &&
        label.length <= 63 &&
        /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)

      );

      if (!valid) {

        return "Nom d'hôte non conforme au format DNS usuel";
      }

      return labels.length === 1
        ? "Nom d'hôte simple"
        : "Nom de domaine";
    };

    /* ========================================
       ANALYSE URL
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

      return {

        protocol: url.protocol
          .replace(":", "")
          .toUpperCase(),

        hostname: url.hostname,

        hostType: inspectHostname(
          url.hostname
        ),

        port: url.port || standardPort,

        standardPort: !url.port,

        pathname: url.pathname,

        parameters,

        parameterCount: parameters.length,

        hasFragment: value.includes("#")
      };
    };

    /* ========================================
       CONVERSIONS IPV4
    ======================================== */

    const ipToNumber = octets => {

      return octets.reduce(
        (value, octet) =>
          value * 256 + octet,
        0
      );
    };

    const numberToIP = value => {

      return [24, 16, 8, 0].map(
        shift =>
          Math.floor(value / 2 ** shift) % 256
      ).join(".");
    };

    const numberToBinary = value => {

      return value
        .toString(2)
        .padStart(32, "0")
        .match(/.{8}/g)
        .join(".");
    };

    /* ========================================
       CALCULATEUR DE SOUS-RÉSEAUX IPV4
    ======================================== */

    const calculateSubnet = input => {

      validateLength(input);

      const address = input.trim();

      const match =
        /^([^/]+)\/(0|[1-9]|[12]\d|3[0-2])$/
          .exec(address);

      if (!match) {

        throw new Error(
          "Saisissez une adresse IPv4 avec un préfixe CIDR compris entre /0 et /32."
        );
      }

      const octets = parseIPv4(
        match[1]
      );

      if (!octets) {

        throw new Error(
          "L'adresse IPv4 fournie est invalide."
        );
      }

      const prefix = Number(
        match[2]
      );

      const value = ipToNumber(
        octets
      );

      const total =
        2 ** (32 - prefix);

      const network =
        Math.floor(value / total) *
        total;

      const last =
        network + total - 1;

      const mask =
        (2 ** 32) - total;

      const wildcard =
        total - 1;

      const firstHost =
        prefix <= 30
          ? network + 1
          : network;

      const lastHost =
        prefix <= 30
          ? last - 1
          : last;

      const hosts =
        prefix <= 30
          ? total - 2
          : total;

      let note =
        "Capacité théorique du sous-réseau. Les adresses effectivement attribuables dépendent de leur portée et de la configuration du réseau.";

      if (prefix === 31) {

        note =
          "Préfixe /31 : deux adresses hôtes sur une liaison point à point, selon la RFC 3021. Aucun broadcast dirigé distinct.";

      } else if (prefix === 32) {

        note =
          "Préfixe /32 : une seule adresse IPv4, correspondant à une route hôte. Aucun broadcast distinct.";

      } else if (prefix === 0) {

        note =
          "Préfixe /0 : ensemble de l'espace IPv4. Les nombres affichés sont théoriques et ne représentent pas des adresses universellement attribuables.";
      }

      return {

        input: `${octets.join(".")}/${prefix}`,

        prefix,

        network:
          `${numberToIP(network)}/${prefix}`,

        mask: numberToIP(mask),

        wildcard: numberToIP(wildcard),

        broadcast:
          prefix <= 30
            ? numberToIP(last)
            : "Non applicable",

        first: numberToIP(firstHost),

        last: numberToIP(lastHost),

        total,

        hosts,

        binaryIP: numberToBinary(value),

        binaryMask: numberToBinary(mask),

        note
      };
    };

    /* ========================================
       AFFICHAGE DES PARAMÈTRES URL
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

          item.textContent =
            `${name || "(nom vide)"} = ${value || "(valeur vide)"}`;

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
       EFFACEMENT DES RÉSULTATS
    ======================================== */

    const resultFields = {

      url: [
        "protocol",
        "host",
        "host-type",
        "port",
        "path",
        "query-count",
        "fragment"
      ],

      ip: [
        "version",
        "normalized",
        "scope"
      ],

      subnet: [
        "input-value",
        "prefix",
        "network",
        "mask",
        "wildcard",
        "broadcast",
        "first",
        "last",
        "total",
        "hosts",
        "binary-ip",
        "binary-mask",
        "note"
      ]
    };

    const clearResult = type => {

      state[type] = null;

      resultFields[type].forEach(field => {

        setValue(
          `ni-${type}-${field}`,
          "Non disponible"
        );
      });

      if (type === "url") {

        getElement(
          "ni-url-parameters"
        )?.replaceChildren();
      }

      setHidden(
        `ni-${type}-results`,
        true
      );

      updateExportControl();
    };

    const renderResult = (type, fields) => {

      Object.entries(fields).forEach(
        ([field, value]) => {

          setValue(
            `ni-${type}-${field}`,
            value
          );
        }
      );

      setHidden(
        `ni-${type}-results`,
        false
      );
    };

    /* ========================================
       COMMANDE URL INSPECTOR
    ======================================== */

    const runURLAnalysis = () => {

      clearResult("url");

      try {

        const result = inspectURL(
          readInput("ni-url-input")
        );

        renderResult(
          "url",
          {

            protocol: result.protocol,

            host: result.hostname,

            "host-type": result.hostType,

            port: result.standardPort
              ? `${result.port} (standard)`
              : result.port,

            path: result.pathname,

            "query-count":
              result.parameterCount,

            fragment: result.hasFragment
              ? "Présent"
              : "Absent"
          }
        );

        renderParameters(
          result.parameters
        );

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

        setValue(
          "ni-url-status",
          "Analyse syntaxique terminée. Aucune requête réseau effectuée vers cette adresse."
        );

      } catch (error) {

        clearResult("url");

        setValue(
          "ni-url-status",
          error.message
        );
      }

      updateExportControl();
    };

    /* ========================================
       COMMANDE IP INSPECTOR
    ======================================== */

    const runIPAnalysis = () => {

      clearResult("ip");

      try {

        const result = inspectIPAddress(
          readInput("ni-ip-input")
        );

        state.ip = result;

        renderResult(
          "ip",
          {
            version: result.version,
            normalized: result.normalized,
            scope: result.scope
          }
        );

        setValue(
          "ni-ip-status",
          "Adresse reconnue. Analyse syntaxique terminée."
        );

      } catch (error) {

        clearResult("ip");

        setValue(
          "ni-ip-status",
          error.message
        );
      }

      updateExportControl();
    };

    /* ========================================
       COMMANDE SUBNET CALCULATOR
    ======================================== */

    const runSubnetAnalysis = () => {

      clearResult("subnet");

      try {

        const result = calculateSubnet(
          readInput("ni-subnet-input")
        );

        state.subnet = result;

        renderResult(
          "subnet",
          {

            "input-value": result.input,

            prefix: `/${result.prefix}`,

            network: result.network,

            mask: result.mask,

            wildcard: result.wildcard,

            broadcast: result.broadcast,

            first: result.first,

            last: result.last,

            total: formatNumber(
              result.total
            ),

            hosts: formatNumber(
              result.hosts
            ),

            "binary-ip": result.binaryIP,

            "binary-mask": result.binaryMask,

            note: result.note
          }
        );

        setValue(
          "ni-subnet-status",
          "Calcul terminé. Aucune requête réseau effectuée."
        );

      } catch (error) {

        clearResult("subnet");

        setValue(
          "ni-subnet-status",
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

      if (
        !state.url &&
        !state.ip &&
        !state.subnet
      ) return;

      const url = state.url;
      const ip = state.ip;
      const subnet = state.subnet;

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

        : ["Aucune URL analysée."];

      const ipLines = ip

        ? [

            `Version : ${ip.version}`,

            `Adresse normalisée : ${ip.normalized}`,

            `Catégorie : ${ip.scope}`

          ]

        : ["Aucune adresse IP analysée."];

      const subnetLines = subnet

        ? [

            `Adresse saisie : ${subnet.input}`,

            `Préfixe CIDR : /${subnet.prefix}`,

            `Adresse réseau : ${subnet.network}`,

            `Masque : ${subnet.mask}`,

            `Masque inverse : ${subnet.wildcard}`,

            `Broadcast : ${subnet.broadcast}`,

            `Premier hôte : ${subnet.first}`,

            `Dernier hôte : ${subnet.last}`,

            `Nombre total d'adresses : ${formatNumber(subnet.total)}`,

            `Nombre théorique d'hôtes : ${formatNumber(subnet.hosts)}`,

            `Adresse en binaire : ${subnet.binaryIP}`,

            `Masque en binaire : ${subnet.binaryMask}`,

            "",

            subnet.note

          ]

        : ["Aucun sous-réseau calculé."];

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

        "3. CALCUL DE SOUS-RÉSEAU IPV4",

        ...subnetLines,

        "",

        "4. INFORMATIONS ET LIMITES",

        "",

        "L'analyse porte uniquement sur la structure des adresses saisies.",

        "Aucune résolution DNS, vérification de disponibilité ou analyse de port distant n'a été effectuée.",

        "Les catégories d'adresses IP ne garantissent pas leur accessibilité ou leur routage.",

        "Les capacités de sous-réseau sont théoriques et ne garantissent pas la disponibilité effective des adresses.",

        "Les préfixes /31 sont interprétés dans le contexte des liaisons point à point.",

        "Les chemins, noms et valeurs des paramètres, contenus des fragments et résultats d'encodage ne sont pas inclus dans le rapport.",

        "Le rapport peut contenir des noms d'hôtes, des adresses IP et des informations de sous-réseau sensibles.",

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
        "ni-subnet-input",
        "ni-codec-input",
        "ni-codec-output"
      ].forEach(id => {

        const element = getElement(id);

        if (element) {
          element.value = "";
        }
      });

      clearResult("url");

      clearResult("ip");

      clearResult("subnet");

      setValue(
        "ni-url-status",
        "En attente d'une adresse URL."
      );

      setValue(
        "ni-ip-status",
        "En attente d'une adresse IP."
      );

      setValue(
        "ni-subnet-status",
        "En attente d'une adresse IPv4 avec préfixe CIDR."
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

    const bindForm = (id, handler) => {

      getElement(id)?.addEventListener(
        "submit",
        event => {

          event.preventDefault();

          handler();
        }
      );
    };

    bindForm(
      "ni-url-form",
      runURLAnalysis
    );

    bindForm(
      "ni-ip-form",
      runIPAnalysis
    );

    bindForm(
      "ni-subnet-form",
      runSubnetAnalysis
    );

    bindForm(
      "ni-codec-form",
      () => runCodec("encode")
    );

    getElement(
      "ni-codec-decode"
    )?.addEventListener(
      "click",
      () => runCodec("decode")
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

    [
      ["ni-url-input", "url"],
      ["ni-ip-input", "ip"],
      ["ni-subnet-input", "subnet"]
    ].forEach(([id, type]) => {

      getElement(id)?.addEventListener(
        "input",
        () => {

          clearResult(type);

          setValue(
            `ni-${type}-status`,
            "Saisie modifiée. Relancez l'analyse."
          );
        }
      );
    });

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