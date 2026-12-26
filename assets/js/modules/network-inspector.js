/* ========================================
   TAKOUBAKOY LAB — Network Inspector

   Version : 0.5.0

   URL & IP Inspector
   IPv4 & IPv6 Subnet Calculators
   IP Address Converter
   IP Membership Checker
   CIDR Comparator
   URL Encoder / Decoder

   External module : subnet-analyzer.js
======================================== */

(() => {
  "use strict";

  const initNetworkInspector = () => {

    const root = document.getElementById(
      "network-inspector"
    );

    if (!root) return;

    const VERSION = "0.5.0";

    const MAX_INPUT_LENGTH = 4096;

    const MAX_DISPLAYED_PARAMETERS = 50;

    const state = {
      url: null,
      ip: null,
      subnet: null,
      "ipv6-subnet": null,
      converter: null,
      membership: null,
      comparison: null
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

    const formatNumber = value =>
      value.toLocaleString("fr-FR");

    const hasResults = () => {

      return Object.values(state).some(
        result => result !== null
      );
    };

    const updateExportControl = () => {

      const button = getElement("ni-export");

      if (button) {

        button.disabled = !hasResults();
      }
    };

    /* ========================================
       CONNEXION SUBNET ANALYZER
    ======================================== */

    const getSubnetAnalyzer = () => {

      const analyzer =
        window.TAKOUBAKOY_SUBNET_ANALYZER;

      if (
        !analyzer ||

        typeof analyzer.analyzeMembership !== "function" ||

        typeof analyzer.compareSubnets !== "function"
      ) {

        throw new Error(
          "Le moteur Subnet Analyzer n'est pas disponible. Actualisez la page et réessayez."
        );
      }

      return analyzer;
    };

    const getRelationLabel = relation => {

      const labels = {

        equal: "Les deux blocs sont identiques",

        disjoint: "Les deux blocs sont disjoints",

        "a-contains-b":
          "Le bloc A contient entièrement le bloc B",

        "b-contains-a":
          "Le bloc B contient entièrement le bloc A"
      };

      return labels[relation] ||
        "Relation non déterminée";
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

        (a === 172 && b >= 16 && b <= 31) ||

        (a === 192 && b === 168)
      ) {
        return "Adresse privée IPv4";
      }

      if (a === 169 && b === 254) {
        return "Adresse de liaison locale";
      }

      if (a === 100 && b >= 64 && b <= 127) {
        return "Espace d'adressage partagé";
      }

      if (a >= 224 && a <= 239) {
        return "Adresse multicast IPv4";
      }

      if (
        (a === 192 && b === 0 && c === 2) ||
        (a === 198 && b === 51 && c === 100) ||
        (a === 203 && b === 0 && c === 113)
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

      if ((firstGroup & 0xfe00) === 0xfc00) {
        return "Adresse locale unique — ULA";
      }

      if ((firstGroup & 0xffc0) === 0xfe80) {
        return "Adresse de liaison locale";
      }

      if ((firstGroup & 0xff00) === 0xff00) {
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
       ANALYSE GÉNÉRALE IP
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
        "Adresse IPv4 ou IPv6 non reconnue. Utilisez les calculateurs de sous-réseaux pour les préfixes CIDR."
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

      const domain = hostname.replace(/\.$/, "");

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

        hostType: inspectHostname(url.hostname),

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

      const octets = parseIPv4(match[1]);

      if (!octets) {

        throw new Error(
          "L'adresse IPv4 fournie est invalide."
        );
      }

      const prefix = Number(match[2]);

      const value = ipToNumber(octets);

      const total = 2 ** (32 - prefix);

      const network =
        Math.floor(value / total) * total;

      const last = network + total - 1;

      const mask = (2 ** 32) - total;

      const wildcard = total - 1;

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
       EXPANSION IPV6
    ======================================== */

    const expandIPv6 = address => {

      const parts = address.split("::");

      if (parts.length > 2) {

        throw new Error(
          "Adresse IPv6 invalide."
        );
      }

      const left = parts[0]
        ? parts[0].split(":")
        : [];

      const right =
        parts.length === 2 && parts[1]
          ? parts[1].split(":")
          : [];

      let groups;

      if (parts.length === 2) {

        const missing =
          8 - left.length - right.length;

        if (missing < 1) {

          throw new Error(
            "Adresse IPv6 invalide."
          );
        }

        groups = [

          ...left,

          ...Array(missing).fill("0"),

          ...right

        ];

      } else {

        groups = left;
      }

      if (
        groups.length !== 8 ||

        groups.some(
          group => !/^[0-9a-f]{1,4}$/i.test(group)
        )
      ) {

        throw new Error(
          "Adresse IPv6 invalide."
        );
      }

      return groups.map(
        group =>
          group.toLowerCase().padStart(4, "0")
      );
    };

    /* ========================================
       CONVERSIONS IPV6 SUR 128 BITS
    ======================================== */

    const fullIPv6 = value => {

      return value
        .toString(16)
        .padStart(32, "0")
        .match(/.{4}/g)
        .join(":");
    };

    const shortIPv6 = value => {

      const groups = fullIPv6(value)
        .split(":")
        .map(
          group =>
            parseInt(group, 16).toString(16)
        );

      let best = -1;

      let length = 0;

      for (let i = 0; i < 8;) {

        if (groups[i] !== "0") {

          i += 1;

          continue;
        }

        let end = i;

        while (
          end < 8 &&
          groups[end] === "0"
        ) {

          end += 1;
        }

        if (end - i > length) {

          best = i;

          length = end - i;
        }

        i = end;
      }

      if (length < 2) {

        return groups.join(":");
      }

      return (

        `${groups.slice(0, best).join(":")}` +

        "::" +

        `${groups.slice(best + length).join(":")}`

      );
    };

    const ipv6ToBinary = value => {

      return value
        .toString(2)
        .padStart(128, "0")
        .match(/.{16}/g)
        .join(":");
    };

    /* ========================================
       CALCUL IPV6 AVEC BIGINT
    ======================================== */

    const calculateIPv6Block = (
      normalized,
      prefix
    ) => {

      if (typeof BigInt !== "function") {

        throw new Error(
          "Ce navigateur ne prend pas en charge les calculs BigInt."
        );
      }

      const expanded = expandIPv6(
        normalized
      ).join(":");

      const value = BigInt(
        "0x" + expanded.replace(/:/g, "")
      );

      const one = BigInt(1);

      const total =
        one << BigInt(128 - prefix);

      const network =
        (value / total) * total;

      const last =
        network + total - one;

      const mask =
        (one << BigInt(128)) - total;

      return {

        expanded,

        compressed: shortIPv6(value),

        network:
          `${shortIPv6(network)}/${prefix}`,

        first: shortIPv6(network),

        last: shortIPv6(last),

        total,

        mask: fullIPv6(mask),

        binaryIP: ipv6ToBinary(value),

        binaryMask: ipv6ToBinary(mask)
      };
    };

    /* ========================================
       CALCULATEUR DE SOUS-RÉSEAUX IPV6
    ======================================== */

    const calculateIPv6Subnet = input => {

      validateLength(input);

      const address = input.trim();

      const match =
        /^([^/]+)\/(0|[1-9]\d{0,2})$/
          .exec(address);

      if (
        !match ||
        Number(match[2]) > 128
      ) {

        throw new Error(
          "Saisissez une adresse IPv6 avec un préfixe CIDR compris entre /0 et /128."
        );
      }

      if (/[\s\[\]%]/.test(match[1])) {

        throw new Error(
          "Utilisez une adresse IPv6 sans crochets, espaces ou identifiant de zone."
        );
      }

      const normalized = parseIPv6(
        match[1]
      );

      if (!normalized) {

        throw new Error(
          "L'adresse IPv6 fournie est invalide."
        );
      }

      const prefix = Number(match[2]);

      const block = calculateIPv6Block(
        normalized,
        prefix
      );

      let note =
        "Capacité mathématique du bloc IPv6. Les adresses effectivement attribuables dépendent de leur portée et de la configuration du réseau. IPv6 ne possède pas d'adresse de broadcast.";

      if (prefix === 0) {

        note =
          "Préfixe /0 : totalité de l'espace d'adressage IPv6. Ce nombre d'adresses est purement théorique.";

      } else if (prefix === 128) {

        note =
          "Préfixe /128 : une seule adresse IPv6. Aucun broadcast.";

      } else if (prefix === 127) {

        note =
          "Préfixe /127 : bloc de deux adresses IPv6. Leur utilisation dépend de la configuration du réseau.";
      }

      return {

        input:
          `${block.compressed}/${prefix}`,

        prefix,

        hostBits: 128 - prefix,

        expanded: block.expanded,

        compressed: block.compressed,

        network: block.network,

        first: block.first,

        last: block.last,

        total: block.total,

        mask: block.mask,

        binaryIP: block.binaryIP,

        binaryMask: block.binaryMask,

        note
      };
    };

    /* ========================================
       IP ADDRESS CONVERTER
    ======================================== */

    const convertIPAddress = (
      input,
      family,
      format
    ) => {

      validateLength(input);

      if (typeof BigInt !== "function") {

        throw new Error(
          "Ce navigateur ne prend pas en charge les calculs BigInt."
        );
      }

      if (!["ipv4", "ipv6"].includes(family)) {

        throw new Error(
          "Sélectionnez IPv4 ou IPv6."
        );
      }

      const address = input.trim();

      if (!address) {

        throw new Error(
          "Saisissez une valeur à convertir."
        );
      }

      const isIPv4 = family === "ipv4";

      const bits = isIPv4 ? 32 : 128;

      const max =
        (BigInt(1) << BigInt(bits)) - BigInt(1);

      let value;

      if (format === "address") {

        if (isIPv4) {

          const octets = parseIPv4(address);

          if (!octets) {

            throw new Error(
              "Adresse IPv4 invalide."
            );
          }

          value = BigInt(
            ipToNumber(octets)
          );

        } else {

          if (/[\s\[\]%/]/.test(address)) {

            throw new Error(
              "Utilisez une adresse IPv6 sans préfixe, crochets, espaces ou identifiant de zone."
            );
          }

          const normalized = parseIPv6(address);

          if (!normalized) {

            throw new Error(
              "Adresse IPv6 invalide."
            );
          }

          value = BigInt(
            "0x" + expandIPv6(normalized).join("")
          );
        }

      } else if (format === "decimal") {

        if (
          !/^\d+$/.test(address) ||

          address.length > (isIPv4 ? 10 : 39)
        ) {

          throw new Error(
            "Saisissez un entier décimal non signé, sans séparateur."
          );
        }

        value = BigInt(address);

      } else if (format === "binary") {

        const grouped = isIPv4

          ? /^(?:[01]{8}\.){3}[01]{8}$/

          : /^(?:[01]{16}:){7}[01]{16}$/;

        const digits = grouped.test(address)

          ? address.replace(/[.:]/g, "")

          : address.replace(/^0b/i, "");

        if (
          !/^[01]+$/.test(digits) ||
          digits.length > bits
        ) {

          throw new Error(
            `Saisissez au maximum ${bits} bits binaires, ou une représentation complète groupée.`
          );
        }

        value = BigInt("0b" + digits);

      } else if (format === "hexadecimal") {

        const digits = address.replace(
          /^0x/i,
          ""
        );

        if (
          !/^[0-9a-f]+$/i.test(digits) ||

          digits.length > bits / 4
        ) {

          throw new Error(
            `Saisissez au maximum ${bits / 4} chiffres hexadécimaux.`
          );
        }

        value = BigInt("0x" + digits);

      } else {

        throw new Error(
          "Sélectionnez un format de saisie valide."
        );
      }

      if (
        value < BigInt(0) ||
        value > max
      ) {

        throw new Error(
          `Valeur hors de l'espace d'adressage ${isIPv4 ? "IPv4" : "IPv6"}.`
        );
      }

      const normalized = isIPv4

        ? numberToIP(Number(value))

        : shortIPv6(value);

      return {

        version: isIPv4 ? "IPv4" : "IPv6",

        inputFormat: {

          address: "Adresse IP",

          decimal: "Entier décimal",

          binary: "Binaire",

          hexadecimal: "Hexadécimal"

        }[format],

        normalized,

        bits,

        decimal: value.toString(10),

        hexadecimal:
          "0x" +
          value.toString(16)
            .padStart(bits / 4, "0"),

        binary: isIPv4

          ? numberToBinary(Number(value))

          : ipv6ToBinary(value),

        expanded: isIPv4

          ? "Non applicable"

          : fullIPv6(value),

        compressed: isIPv4

          ? "Non applicable"

          : normalized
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

        const item =
          document.createElement("li");

        item.textContent =
          "Aucun paramètre détecté.";

        list.appendChild(item);

        return;
      }

      parameters
        .slice(0, MAX_DISPLAYED_PARAMETERS)
        .forEach(([name, value]) => {

          const item =
            document.createElement("li");

          item.textContent =
            `${name || "(nom vide)"} = ${value || "(valeur vide)"}`;

          list.appendChild(item);
        });

      if (
        parameters.length >
        MAX_DISPLAYED_PARAMETERS
      ) {

        const item =
          document.createElement("li");

        item.textContent =
          `${parameters.length - MAX_DISPLAYED_PARAMETERS} paramètre(s) supplémentaire(s) non affiché(s).`;

        list.appendChild(item);
      }
    };

    /* ========================================
       CHAMPS DE RÉSULTATS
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
      ],

      "ipv6-subnet": [

        "input-value",

        "prefix",

        "host-bits",

        "expanded",

        "compressed",

        "network",

        "first",

        "last",

        "total",

        "mask",

        "binary-ip",

        "binary-mask",

        "note"
      ],

      converter: [

        "version",

        "input-format",

        "normalized",

        "bits",

        "decimal",

        "hexadecimal",

        "binary",

        "expanded",

        "compressed"
      ],

      membership: [

        "version",

        "address",

        "network",

        "first",

        "last",

        "member",

        "position",

        "offset",

        "total"
      ],

      comparison: [

        "version",

        "network-a",

        "network-b",

        "total-a",

        "total-b",

        "overlap",

        "relation",

        "intersection",

        "first",

        "last",

        "common-count"
      ]
    };

    /* ========================================
       GESTION DES RÉSULTATS
    ======================================== */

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

            "query-count": result.parameterCount,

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
       COMMANDE SUBNET CALCULATOR IPV4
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

            total: formatNumber(result.total),

            hosts: formatNumber(result.hosts),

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
       COMMANDE SUBNET CALCULATOR IPV6
    ======================================== */

    const runIPv6SubnetAnalysis = () => {

      clearResult("ipv6-subnet");

      try {

        const result = calculateIPv6Subnet(
          readInput("ni-ipv6-subnet-input")
        );

        state["ipv6-subnet"] = result;

        renderResult(
          "ipv6-subnet",
          {

            "input-value": result.input,

            prefix: `/${result.prefix}`,

            "host-bits": result.hostBits,

            expanded: result.expanded,

            compressed: result.compressed,

            network: result.network,

            first: result.first,

            last: result.last,

            total: formatNumber(result.total),

            mask: result.mask,

            "binary-ip": result.binaryIP,

            "binary-mask": result.binaryMask,

            note: result.note
          }
        );

        setValue(
          "ni-ipv6-subnet-status",
          "Calcul IPv6 terminé. Aucune requête réseau effectuée."
        );

      } catch (error) {

        clearResult("ipv6-subnet");

        setValue(
          "ni-ipv6-subnet-status",
          error.message
        );
      }

      updateExportControl();
    };

    /* ========================================
       COMMANDE IP ADDRESS CONVERTER
    ======================================== */

    const runIPConversion = () => {

      clearResult("converter");

      try {

        const result = convertIPAddress(

          readInput("ni-converter-input"),

          readInput("ni-converter-family"),

          readInput("ni-converter-format")

        );

        state.converter = result;

        renderResult(
          "converter",
          {

            version: result.version,

            "input-format": result.inputFormat,

            normalized: result.normalized,

            bits: result.bits,

            decimal: result.decimal,

            hexadecimal: result.hexadecimal,

            binary: result.binary,

            expanded: result.expanded,

            compressed: result.compressed
          }
        );

        setValue(
          "ni-converter-status",
          "Conversion terminée avec précision entière. Aucune requête réseau effectuée."
        );

      } catch (error) {

        clearResult("converter");

        setValue(
          "ni-converter-status",
          error.message
        );
      }

      updateExportControl();
    };

    /* ========================================
       IP MEMBERSHIP CHECKER
       INTRODUIT EN VERSION 0.5.0
    ======================================== */

    const runMembershipAnalysis = () => {

      clearResult("membership");

      try {

        const analyzer = getSubnetAnalyzer();

        const result = analyzer.analyzeMembership(

          readInput("ni-membership-address-input"),

          readInput("ni-membership-cidr-input")

        );

        state.membership = result;

        renderResult(
          "membership",
          {

            version: result.family,

            address: result.address,

            network: result.network,

            first: result.first,

            last: result.last,

            member: result.member

              ? "Oui — adresse incluse"

              : "Non — adresse hors du bloc",

            position: result.position,

            offset: result.offset,

            total: result.total
          }
        );

        setValue(
          "ni-membership-status",

          result.member

            ? "Analyse terminée : l'adresse appartient au bloc CIDR."

            : "Analyse terminée : l'adresse n'appartient pas au bloc CIDR."
        );

      } catch (error) {

        clearResult("membership");

        setValue(
          "ni-membership-status",
          error.message
        );
      }

      updateExportControl();
    };

    /* ========================================
       CIDR COMPARATOR
       INTRODUIT EN VERSION 0.5.0
    ======================================== */

    const runCIDRComparison = () => {

      clearResult("comparison");

      try {

        const analyzer = getSubnetAnalyzer();

        const result = analyzer.compareSubnets(

          readInput("ni-comparison-a-input"),

          readInput("ni-comparison-b-input")

        );

        state.comparison = result;

        renderResult(
          "comparison",
          {

            version: result.family,

            "network-a": result.networkA,

            "network-b": result.networkB,

            "total-a": result.totalA,

            "total-b": result.totalB,

            overlap: result.overlap
              ? "Oui"
              : "Non",

            relation: getRelationLabel(
              result.relation
            ),

            intersection: result.intersection,

            first: result.first,

            last: result.last,

            "common-count": result.commonCount
          }
        );

        setValue(
          "ni-comparison-status",
          "Comparaison CIDR terminée. Aucune requête réseau effectuée."
        );

      } catch (error) {

        clearResult("comparison");

        setValue(
          "ni-comparison-status",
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

      if (!hasResults()) return;

      const url = state.url;

      const ip = state.ip;

      const subnet = state.subnet;

      const ipv6Subnet = state["ipv6-subnet"];

      const converter = state.converter;

      const membership = state.membership;

      const comparison = state.comparison;

      /* ANALYSE URL */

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

      /* ANALYSE IP */

      const ipLines = ip

        ? [

            `Version : ${ip.version}`,

            `Adresse normalisée : ${ip.normalized}`,

            `Catégorie : ${ip.scope}`

          ]

        : ["Aucune adresse IP analysée."];

      /* CALCUL IPV4 */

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

        : ["Aucun sous-réseau IPv4 calculé."];

      /* CALCUL IPV6 */

      const ipv6Lines = ipv6Subnet

        ? [

            `Adresse normalisée : ${ipv6Subnet.input}`,

            `Préfixe CIDR : /${ipv6Subnet.prefix}`,

            `Bits hors préfixe : ${ipv6Subnet.hostBits}`,

            `Adresse développée : ${ipv6Subnet.expanded}`,

            `Adresse compressée : ${ipv6Subnet.compressed}`,

            `Préfixe réseau : ${ipv6Subnet.network}`,

            `Première adresse du bloc : ${ipv6Subnet.first}`,

            `Dernière adresse du bloc : ${ipv6Subnet.last}`,

            `Nombre total d'adresses : ${formatNumber(ipv6Subnet.total)}`,

            `Masque hexadécimal : ${ipv6Subnet.mask}`,

            `Adresse binaire : ${ipv6Subnet.binaryIP}`,

            `Masque binaire : ${ipv6Subnet.binaryMask}`,

            "",

            ipv6Subnet.note

          ]

        : ["Aucun sous-réseau IPv6 calculé."];

      /* CONVERSION IP */

      const converterLines = converter

        ? [

            `Version IP : ${converter.version}`,

            `Format d'entrée : ${converter.inputFormat}`,

            `Adresse normalisée : ${converter.normalized}`,

            `Longueur : ${converter.bits} bits`,

            `Entier décimal exact : ${converter.decimal}`,

            `Valeur hexadécimale : ${converter.hexadecimal}`,

            `Représentation binaire : ${converter.binary}`,

            `Adresse développée : ${converter.expanded}`,

            `Adresse compressée : ${converter.compressed}`

          ]

        : ["Aucune conversion d'adresse IP effectuée."];

      /* APPARTENANCE CIDR */

      const membershipLines = membership

        ? [

            `Version IP : ${membership.family}`,

            `Adresse analysée : ${membership.address}`,

            `Bloc CIDR normalisé : ${membership.network}`,

            `Appartenance : ${membership.member ? "Oui" : "Non"}`,

            `Première adresse du bloc : ${membership.first}`,

            `Dernière adresse du bloc : ${membership.last}`,

            `Position : ${membership.position}`,

            `Décalage depuis le début du bloc : ${membership.offset}`,

            `Nombre total d'adresses du bloc : ${membership.total}`

          ]

        : ["Aucune analyse d'appartenance effectuée."];

      /* COMPARAISON CIDR */

      const comparisonLines = comparison

        ? [

            `Version IP : ${comparison.family}`,

            `Bloc A : ${comparison.networkA}`,

            `Bloc B : ${comparison.networkB}`,

            `Capacité du bloc A : ${comparison.totalA}`,

            `Capacité du bloc B : ${comparison.totalB}`,

            `Chevauchement : ${comparison.overlap ? "Oui" : "Non"}`,

            `Relation : ${getRelationLabel(comparison.relation)}`,

            `Intersection CIDR : ${comparison.intersection}`,

            `Première adresse commune : ${comparison.first}`,

            `Dernière adresse commune : ${comparison.last}`,

            `Nombre exact d'adresses communes : ${comparison.commonCount}`

          ]

        : ["Aucune comparaison de blocs CIDR effectuée."];

      /* CONSTRUCTION DU RAPPORT FINAL */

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

        "4. CALCUL DE SOUS-RÉSEAU IPV6",

        ...ipv6Lines,

        "",

        "5. CONVERSION D'ADRESSE IP",

        ...converterLines,

        "",

        "6. APPARTENANCE À UN SOUS-RÉSEAU",

        ...membershipLines,

        "",

        "7. COMPARAISON DE BLOCS CIDR",

        ...comparisonLines,

        "",

        "8. INFORMATIONS ET LIMITES",

        "",

        "L'analyse porte uniquement sur la structure des adresses saisies.",

        "Aucune résolution DNS, vérification de disponibilité ou analyse de port distant n'a été effectuée.",

        "Les catégories d'adresses IP ne garantissent pas leur accessibilité ou leur routage.",

        "Les capacités de sous-réseau sont mathématiques et ne garantissent pas la disponibilité effective des adresses.",

        "Les préfixes IPv4 /31 sont interprétés dans le contexte des liaisons point à point.",

        "IPv6 ne possède pas d'adresse de broadcast.",

        "Les calculs IPv6 sont réalisés avec BigInt sur 128 bits.",

        "Les conversions numériques respectent les limites des espaces IPv4 et IPv6.",

        "Les conversions changent la représentation d'une adresse, et non son protocole IP.",

        "L'appartenance à un bloc CIDR est une propriété mathématique et ne garantit pas qu'une adresse est attribuable ou accessible.",

        "Les comparaisons CIDR portent uniquement sur des blocs de même famille IP.",

        "Les intersections représentent des blocs d'adresses mathématiques et non des machines détectées sur un réseau.",

        "Les chemins, noms et valeurs des paramètres, contenus des fragments et résultats d'encodage ne sont pas inclus dans le rapport.",

        "Le rapport peut contenir des noms d'hôtes, des adresses IP, leurs représentations numériques et des informations de sous-réseau sensibles.",

        "Vérifiez son contenu avant de le partager.",

        "",

        "========================================",

        "Rapport généré localement par TAKOUBAKOY LAB.",

        "Digital Independence"

      ].join("\n");

      /* TÉLÉCHARGEMENT LOCAL */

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

        "ni-ipv6-subnet-input",

        "ni-converter-input",

        "ni-membership-address-input",

        "ni-membership-cidr-input",

        "ni-comparison-a-input",

        "ni-comparison-b-input",

        "ni-codec-input",

        "ni-codec-output"

      ].forEach(id => {

        const element = getElement(id);

        if (element) {

          element.value = "";
        }
      });

      const familySelect = getElement(
        "ni-converter-family"
      );

      const formatSelect = getElement(
        "ni-converter-format"
      );

      if (familySelect) {

        familySelect.value = "ipv4";
      }

      if (formatSelect) {

        formatSelect.value = "address";
      }

      Object.keys(resultFields).forEach(
        clearResult
      );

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
        "ni-ipv6-subnet-status",
        "En attente d'une adresse IPv6 avec préfixe CIDR."
      );

      setValue(
        "ni-converter-status",
        "En attente d'une valeur à convertir."
      );

      setValue(
        "ni-membership-status",
        "En attente d'une adresse IP et d'un bloc CIDR."
      );

      setValue(
        "ni-comparison-status",
        "En attente de deux blocs CIDR à comparer."
      );

      setValue(
        "ni-codec-status",
        "En attente d'une chaîne à traiter."
      );

      updateExportControl();
    };

    /* ========================================
       ÉVÉNEMENTS DES FORMULAIRES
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
      "ni-ipv6-subnet-form",
      runIPv6SubnetAnalysis
    );

    bindForm(
      "ni-converter-form",
      runIPConversion
    );

    bindForm(
      "ni-membership-form",
      runMembershipAnalysis
    );

    bindForm(
      "ni-comparison-form",
      runCIDRComparison
    );

    bindForm(
      "ni-codec-form",
      () => runCodec("encode")
    );

    /* ========================================
       ÉVÉNEMENTS DES BOUTONS
    ======================================== */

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

    /* ========================================
       INVALIDATION DES RÉSULTATS
    ======================================== */

    [

      ["ni-url-input", "url"],

      ["ni-ip-input", "ip"],

      ["ni-subnet-input", "subnet"],

      ["ni-ipv6-subnet-input", "ipv6-subnet"],

      ["ni-converter-input", "converter"],

      ["ni-membership-address-input", "membership"],

      ["ni-membership-cidr-input", "membership"],

      ["ni-comparison-a-input", "comparison"],

      ["ni-comparison-b-input", "comparison"]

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

    /* ========================================
       SÉLECTEURS DU CONVERTISSEUR
    ======================================== */

    [

      "ni-converter-family",

      "ni-converter-format"

    ].forEach(id => {

      getElement(id)?.addEventListener(
        "change",
        () => {

          clearResult("converter");

          setValue(
            "ni-converter-status",
            "Format ou famille IP modifié. Relancez la conversion."
          );
        }
      );
    });

    /* ========================================
       RÉINITIALISATION DU CODEC
    ======================================== */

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