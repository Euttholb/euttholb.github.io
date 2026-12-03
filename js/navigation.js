const pageContent = document.querySelector("#page-content");

const heroOverlay = document.querySelector(".hero-overlay");

let isNavigating = false;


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

    const isHomepage =
      newContent.querySelector(".hero-content") !== null;

    pageContent.inert = true;

    pageContent.classList.add("is-hidden");

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    await sleep(reducedMotion ? 0 : 400);



    pageContent.innerHTML = newContent.innerHTML;

    pageContent.scrollTop = 0;

    document.title = doc.title;

    heroOverlay.classList.toggle(
      "project-mode",
      !isHomepage
    );

    if (isHomepage) {

      restoreHomepage();

    }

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