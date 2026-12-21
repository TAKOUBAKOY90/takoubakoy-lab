/* ========================================
   TAKOUBAKOY LAB — JavaScript principal
   Digital Independence
   Version : 1.2.0
======================================== */

(() => {
  "use strict";

  /**
   * Navigation mobile.
   */
  const initMobileMenu = () => {

    const header = document.querySelector(".site-header");
    const toggle = document.querySelector(".menu-toggle");
    const navigation = document.querySelector("#main-navigation");

    if (!header || !toggle || !navigation) {
      return;
    }

    const mobile = window.matchMedia("(max-width: 900px)");

    const setMenu = (open) => {
      header.classList.toggle("menu-open", open);

      toggle.setAttribute(
        "aria-expanded",
        String(open)
      );

      toggle.setAttribute(
        "aria-label",
        open ? "Fermer le menu" : "Ouvrir le menu"
      );
    };

    header.classList.add("has-mobile-menu");

    setMenu(false);

    // Ouverture et fermeture.
    toggle.addEventListener("click", () => {
      const isOpen =
        toggle.getAttribute("aria-expanded") === "true";

      setMenu(!isOpen);
    });

    // Fermeture après sélection d'un lien.
    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (mobile.matches) {
          setMenu(false);
        }
      });
    });

    // Fermeture avec la touche Échap.
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        header.classList.contains("menu-open")
      ) {
        setMenu(false);
        toggle.focus();
      }
    });

    // Fermeture lors d'un clic extérieur.
    document.addEventListener("click", (event) => {
      if (
        mobile.matches &&
        !header.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    // Réinitialisation après changement de taille.
    mobile.addEventListener("change", () => {
      setMenu(false);
    });

  };

  /**
   * Initialisation globale.
   */
  const init = () => {

    document.documentElement.classList.add("js");

    // Diagnostic du navigateur.
    if (
      typeof window.TAKOUBAKOY?.getBrowserInfo === "function"
    ) {
      document.documentElement.classList.add(
        "browser-info-ready"
      );
    }

    // Navigation mobile.
    initMobileMenu();

  };

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      init,
      { once: true }
    );
  } else {
    init();
  }

})();
