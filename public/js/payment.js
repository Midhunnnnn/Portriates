// Payment & Checkout Scripts - Midhun Pencil Portraits

document.addEventListener('DOMContentLoaded', () => {
  const paymentOptions = document.querySelectorAll('.payment-method-option');
  const upiBody = document.getElementById('upiBody');
  const cardBody = document.getElementById('cardBody');
  const netbankingBody = document.getElementById('netbankingBody');
  const codBody = document.getElementById('codBody');

  paymentOptions.forEach(opt => {
    const radio = opt.querySelector('input[type="radio"]');
    radio.addEventListener('change', () => {
      // Clear active class from all
      paymentOptions.forEach(p => p.classList.remove('active'));
      opt.classList.add('active');

      // Hide all bodies
      if (upiBody) upiBody.style.display = 'none';
      if (cardBody) cardBody.style.display = 'none';
      if (netbankingBody) netbankingBody.style.display = 'none';
      if (codBody) codBody.style.display = 'none';

      // Show relevant body
      const method = opt.getAttribute('data-method');
      if (method === 'UPI' && upiBody) upiBody.style.display = 'block';
      if (method === 'Card' && cardBody) cardBody.style.display = 'block';
      if (method === 'NetBanking' && netbankingBody) netbankingBody.style.display = 'block';
      if (method === 'COD' && codBody) codBody.style.display = 'block';

      if (method !== 'COD') {
        showMaintenancePopup();
      }
    });
  });

  // Credit Card Auto-Formatter
  const cardInput = document.querySelector('input[name="card_number"]');
  if (cardInput) {
    cardInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      let formatted = '';
      for (let i = 0; i < val.length; i++) {
        if (i > 0 && i % 4 === 0) formatted += ' ';
        formatted += val[i];
      }
      e.target.value = formatted.substring(0, 19);
    });
  }

  // Payment Maintenance Modal Helpers
  const maintModal = document.getElementById('paymentMaintenanceModal');
  const maintCloseBtn = document.getElementById('pmMaintCloseBtn');
  const maintDismissBtn = document.getElementById('btnDismissMaint');
  const switchToCodBtn = document.getElementById('btnSwitchToCod');
  const verifyUpiBtn = document.getElementById('btnVerifyUpi');

  const showMaintenancePopup = () => {
    if (maintModal) {
      maintModal.classList.add('show');
    } else {
      alert('Please select Cash on Delivery for now. Online payment gateways are currently under maintenance.');
    }
  };

  const hideMaintenancePopup = () => {
    if (maintModal) maintModal.classList.remove('show');
  };

  if (maintCloseBtn) maintCloseBtn.addEventListener('click', hideMaintenancePopup);
  if (maintDismissBtn) maintDismissBtn.addEventListener('click', hideMaintenancePopup);
  if (maintModal) {
    maintModal.addEventListener('click', (e) => {
      if (e.target === maintModal) hideMaintenancePopup();
    });
  }

  if (verifyUpiBtn) {
    verifyUpiBtn.addEventListener('click', showMaintenancePopup);
  }

  if (switchToCodBtn) {
    switchToCodBtn.addEventListener('click', () => {
      const codOption = document.querySelector('.payment-method-option[data-method="COD"]');
      const codRadio = codOption ? codOption.querySelector('input[type="radio"]') : null;
      if (codRadio) {
        codRadio.checked = true;
        codRadio.dispatchEvent(new Event('change'));
        codOption.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      hideMaintenancePopup();
    });
  }

  // Handle Form Submission with COD-Only Maintenance Guard
  const checkoutForm = document.getElementById('checkoutPaymentForm');
  const payBtn = document.getElementById('btnPayNow');

  if (checkoutForm && payBtn) {
    checkoutForm.addEventListener('submit', (e) => {
      const selectedMethod = checkoutForm.querySelector('input[name="payment_method"]:checked');
      if (!selectedMethod || !selectedMethod.value.includes('Cash on Delivery')) {
        e.preventDefault();
        showMaintenancePopup();
        return;
      }

      // Validate recipient name and phone
      const name = document.getElementById('customer_name').value.trim();
      const phone = document.getElementById('customer_phone').value.trim();
      const address = document.getElementById('shipping_address').value.trim();
      const city = document.getElementById('city').value.trim();
      const pincode = document.getElementById('pincode').value.trim();

      if (!name || !phone || !address || !city || !pincode) {
        alert('Please complete all required delivery address fields.');
        e.preventDefault();
        return;
      }

      // Visual progress feedback
      payBtn.disabled = true;
      payBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing & Generating Official Receipt...';
    });
  }
});
