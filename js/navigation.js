const pageContent = document.querySelector("#page-content");

const heroOverlay = document.querySelector(".hero-overlay");

const heroBackground = document.querySelector(".hero-background");

let isNavigating = false;

function updatePageAppearance() {

    const isHomepage =
        pageContent.querySelector(".hero-content") !== null;

    const isProjects =
        pageContent.querySelector(".projects-view") !== null;

    const isDevlog =
        pageContent.querySelector(".devlog") !== null;


    // Background blur

    heroBackground.classList.toggle(
        "devlog-mode",
        isDevlog
    );


    // Overlay darkness

    heroOverlay.classList.toggle(
        "project-mode",
        isProjects
    );

    heroOverlay.classList.toggle(
        "devlog-mode",
        isDevlog
    );


    // Restore homepage text if needed

    if (isHomepage) {

        restoreHomepage();

    }

}

async function loadPage(url) {

  if (isNavigating) return;

  isNavigating = true;


  try {

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Unable to load page");
    }

    const html = await response.text();

    const parser = new DOMParser();

    const doc = parser.parseFromString(html, "text/html");

    const newContent = doc.querySelector("#page-content");

    if (!newContent) {
      throw new Error("Page content not found");
    }

    newContent.querySelectorAll("[src], [href]")
      .forEach(element => {

        for (const attribute of ["src", "href"]) {

          const value = element.getAttribute(attribute);

          if (!value || value.startsWith("#")) {
            continue;
          }

          element.setAttribute(
            attribute,
            new URL(value, response.url).href
          );

        }

      });

    pageContent.innerHTML = newContent.innerHTML;

    pageContent.scrollTop = 0;

    document.title = doc.title;

   updatePageAppearance();

    await new Promise(resolve => {

      requestAnimationFrame(() => {

        requestAnimationFrame(resolve);

      });

    });


    pageContent.classList.remove("is-hidden");

    pageContent.inert = false;


  } catch (error) {

    console.error(error);

    window.location.href = url;

  } finally {

    isNavigating = false;

  }

}

document.addEventListener("click", event => {

  const link = event.target.closest("a[data-nav]");

  if (!link) return;

  if (
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0 ||
    link.hasAttribute("download") ||
    (link.target && link.target !== "_self")
  ) {
    return;
  }

  if (link.origin !== window.location.origin) {
    return;
  }

  event.preventDefault();

  if (
    !document.documentElement.classList.contains(
      "homepage-ready"
    )
  ) {
    return;
  }


  loadPage(link.href);

});