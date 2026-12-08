// Gallery: builds the picture grid from a list and opens a lightbox on click.
(function () {
  // Edit this list to match your own image files in images/gallery/
  const pictures = [
    { src: "images/gallery/1.jpg", alt: "Gallery picture 1" },
    { src: "images/gallery/2.jpg", alt: "Gallery picture 2" },
    { src: "images/gallery/3.jpg", alt: "Gallery picture 3" },
    { src: "images/gallery/4.jpg", alt: "Gallery picture 4" },
    { src: "images/gallery/5.jpg", alt: "Gallery picture 5" },
    { src: "images/gallery/6.jpg", alt: "Gallery picture 6" }
  ];

  const grid = document.getElementById("galleryGrid");
  if (!grid) return;

  // Lightbox elements
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Picture viewer");
  lightbox.innerHTML =
    '<button class="lightbox-close" type="button" aria-label="Close">&times;</button>' +
    '<img alt="">';
  document.body.appendChild(lightbox);

  const lbImg = lightbox.querySelector("img");
  const lbClose = lightbox.querySelector(".lightbox-close");

  function openLightbox(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt;
    lightbox.classList.add("open");
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lbImg.src = "";
  }

  lbClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
  });

  // Build the grid
  pictures.forEach(function (pic) {
    const btn = document.createElement("button");
    btn.className = "gallery-item";
    btn.type = "button";
    btn.setAttribute("aria-label", "Open " + pic.alt);

    const img = document.createElement("img");
    img.src = pic.src;
    img.alt = pic.alt;
    img.loading = "lazy";
    img.width = 1200;
    img.height = 900;

    btn.appendChild(img);
    btn.addEventListener("click", function () {
      openLightbox(pic.src, pic.alt);
    });
    grid.appendChild(btn);
  });
})();