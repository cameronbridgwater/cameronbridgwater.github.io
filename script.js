document.addEventListener("DOMContentLoaded", () => {
  console.log("Portfolio loaded");

  const slideshows = document.querySelectorAll(".pdf-slideshow");
  if (!slideshows.length) return;

  function renderFallbackIframe(container, url) {
    container.innerHTML = `
      <iframe
        class="slideshow-fallback-frame"
        src="${url}#view=FitH"
        title="PDF Document Preview"
      >
        <p>Preview unavailable. <a href="${url}" target="_blank" rel="noopener noreferrer">Open the PDF here.</a></p>
      </iframe>
    `;
  }

  if (!window.pdfjsLib) {
    slideshows.forEach((container) => {
      const url = container.dataset.pdf;
      if (url) renderFallbackIframe(container, url);
    });
    return;
  }

  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  slideshows.forEach((container) => {
    const url = container.dataset.pdf;
    if (!url) return;

    container.innerHTML = `
      <div class="slideshow-stage">
        <canvas></canvas>
      </div>
      <div class="slideshow-controls">
        <button class="slide-btn prev-btn" type="button" disabled>&#8592; Previous</button>
        <span class="slide-counter">Loading slides...</span>
        <button class="slide-btn next-btn" type="button" disabled>Next &#8594;</button>
      </div>
    `;

    const canvas = container.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const prevBtn = container.querySelector(".prev-btn");
    const nextBtn = container.querySelector(".next-btn");
    const counter = container.querySelector(".slide-counter");

    let pdfDoc = null;
    let currentPage = 1;
    let renderTask = null;

    function renderPage(num) {
      if (!pdfDoc) return;
      pdfDoc.getPage(num).then((page) => {
        const viewport = page.getViewport({ scale: 1.5 });
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (renderTask) renderTask.cancel();
        renderTask = page.render({ canvasContext: ctx, viewport });

        counter.textContent = `Slide ${num} of ${pdfDoc.numPages}`;
        prevBtn.disabled = num <= 1;
        nextBtn.disabled = num >= pdfDoc.numPages;
      });
    }

    prevBtn.addEventListener("click", () => {
      if (currentPage <= 1) return;
      currentPage -= 1;
      renderPage(currentPage);
    });

    nextBtn.addEventListener("click", () => {
      if (!pdfDoc || currentPage >= pdfDoc.numPages) return;
      currentPage += 1;
      renderPage(currentPage);
    });

    pdfjsLib
      .getDocument(url)
      .promise.then((doc) => {
        pdfDoc = doc;
        renderPage(currentPage);
      })
      .catch(() => {
        renderFallbackIframe(container, url);
      });
  });
});
