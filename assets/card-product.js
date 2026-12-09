
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-card-product]').forEach((section) => {
    const variantsElement = section.querySelector('#CardVariants');
    if (!variantsElement) return;

    const variants = JSON.parse(variantsElement.textContent);

    const optionSelects = [
      ...section.querySelectorAll('.card-variant-option')
    ];

    const variantId = section.querySelector('#CardVariantId');
    const priceElement = section.querySelector('#CardPrice');
    const addButton = section.querySelector('#CardAddButton');

    const quantitySelect = section.querySelector('#CardQuantity');
    const customQuantity = section.querySelector('#CardCustomQuantity');
    const finalQuantity = section.querySelector('#CardFinalQuantity');

    function formatPrice(cents) {
      const currency = window.Shopify?.currency?.active || 'INR';

      return new Intl.NumberFormat(
        document.documentElement.lang || 'en-IN',
        {
          style: 'currency',
          currency: currency
        }
      ).format(cents / 100);
    }

    function updateQuantity() {
    const isCustom = quantitySelect.value === 'Custom';

    customQuantity.hidden = !isCustom;
    customQuantity.required = isCustom;

    finalQuantity.value = isCustom
        ? customQuantity.value
        : quantitySelect.value;
    }

    function updateVariant() {
      const selectedOptions = optionSelects.map(
        (select) => select.value
      );

      const selectedVariant = variants.find((variant) =>
        variant.options.every(
          (option, index) => option === selectedOptions[index]
        )
      );

      if (!selectedVariant) {
        variantId.value = '';
        priceElement.textContent = 'Combination unavailable';
        addButton.disabled = true;
        return;
      }

      variantId.value = selectedVariant.id;

      priceElement.textContent = formatPrice(selectedVariant.price);

      addButton.disabled = !selectedVariant.available;

      addButton.textContent = selectedVariant.available
        ? 'Add to Cart'
        : 'Sold Out';

      const url = new URL(window.location.href);
      url.searchParams.set('variant', selectedVariant.id);
      window.history.replaceState({}, '', url);
    }

    optionSelects.forEach((select) => {
      select.addEventListener('change', updateVariant);
    });

    quantitySelect.addEventListener('change', updateQuantity);

    customQuantity.addEventListener('input', updateQuantity);

    section.querySelectorAll('.card-thumbnail').forEach((thumbnail) => {
      thumbnail.addEventListener('click', () => {
        const mainImage = section.querySelector('#CardMainImage');

        mainImage.src = thumbnail.dataset.image;
      });
    });

    section.querySelector('#CardProductForm')
      .addEventListener('submit', (event) => {
        updateQuantity();

        if (
          !finalQuantity.value ||
          Number(finalQuantity.value) < 1 ||
          !Number.isInteger(Number(finalQuantity.value))
        ) {
          event.preventDefault();
          customQuantity.reportValidity();
          return;
        }

        if (!variantId.value) {
          event.preventDefault();
        }
      });

    updateQuantity();
    updateVariant();
  });
});
