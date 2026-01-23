let imageObserver: IntersectionObserver | null = null;

const FALLBACK_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="560"%3E%3Crect fill="%23e0e0e0" width="400" height="560"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" fill="%23999" font-size="16" font-family="Arial"%3ENo Image%3C/text%3E%3C/svg%3E';

function loadImage(img: HTMLImageElement): void {
  const src = img.dataset.src;
  if (!src) return;

  const wrapper = img.parentElement;

  // Create a new image to preload
  const tempImg = new Image();

  tempImg.onload = () => {
    img.src = src;
    img.removeAttribute('data-src');
    img.classList.add('loaded');
    wrapper?.classList.add('loaded');
  };

  tempImg.onerror = () => {
    img.src = FALLBACK_IMAGE;
    img.removeAttribute('data-src');
    img.classList.add('loaded', 'error');
    wrapper?.classList.add('loaded');
  };

  tempImg.src = src;
}

export function setupLazyLoading(): void {
  if (imageObserver) {
    imageObserver.disconnect();
  }

  imageObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          loadImage(img);
          imageObserver?.unobserve(img);
        }
      });
    },
    {
      rootMargin: '200px 0px',
      threshold: 0.01,
    }
  );

  // Observe all images with data-src
  document.querySelectorAll<HTMLImageElement>('.card-image[data-src]').forEach((img) => {
    imageObserver?.observe(img);
  });
}

export function disconnectObserver(): void {
  if (imageObserver) {
    imageObserver.disconnect();
    imageObserver = null;
  }
}
