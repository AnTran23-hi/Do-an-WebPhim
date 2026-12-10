/**
 * CINESTREAM - BỘ ĐIỀU KHIỂN ĐĂNG NHẬP, ĐĂNG KÝ & KHÔI PHỤC MẬT KHẨU (LOGIN JS)
 * Chuẩn Netflix Style • Xác thực Realtime Backend API
 */

document.addEventListener('DOMContentLoaded', async () => {
  // File URLs have isolated storage and cannot call the relative auth API.
  // Redirect automatically when the local server is running, or guide the user otherwise.
  if (window.location.protocol === 'file:') {
    const loginUrl = new URL('http://localhost:3000/login.html');
    loginUrl.search = window.location.search;
    loginUrl.hash = window.location.hash;
    try {
      const probe = await fetch('http://localhost:3000/api/movies', { signal: AbortSignal.timeout(1200) });
      if (probe.ok) {
        window.location.replace(loginUrl.href);
        return;
      }
    } catch {}
    const loginAlert = document.getElementById('loginAlert');
    const loginAlertText = document.getElementById('loginAlertText');
    if (loginAlert && loginAlertText) {
      loginAlertText.textContent = 'Máy chủ CineStream chưa bật. Vui lòng chạy file Chay-WebPhim.bat rồi tải lại trang.';
      loginAlert.className = 'auth-alert show auth-alert-error';
    }
  }

  const urlParams = new URLSearchParams(window.location.search);
  const rawRedirect = urlParams.get('redirect') || 'index.html';
  const redirectUrl = (!rawRedirect || rawRedirect.includes('login.html')) ? 'index.html' : rawRedirect;
  const isSwitchMode = urlParams.get('switch') === 'true' || urlParams.has('switch');

  // If user came explicitly to switch accounts, clear session
  if (isSwitchMode) {
    window.CineAuth.clearSession();
  }

  // --- DOM Elements: Views ---
  const loginView = document.getElementById('loginView');
  const registerView = document.getElementById('registerView');
  const linkSwitchToRegister = document.getElementById('linkSwitchToRegister');
  const linkSwitchToLogin = document.getElementById('linkSwitchToLogin');

  // --- DOM Elements: Login Form ---
  const loginForm = document.getElementById('loginForm');
  const loginIdentifier = document.getElementById('loginIdentifier');
  const loginPassword = document.getElementById('loginPassword');
  const loginRememberMe = document.getElementById('loginRememberMe');
  const btnLoginSubmit = document.getElementById('btnLoginSubmit');
  const loginAlert = document.getElementById('loginAlert');
  const loginAlertText = document.getElementById('loginAlertText');
  const loginIdentifierError = document.getElementById('loginIdentifierError');
  const loginPasswordError = document.getElementById('loginPasswordError');
  const btnToggleLoginPassword = document.getElementById('btnToggleLoginPassword');
  const eyeIconLogin = document.getElementById('eyeIconLogin');

  // --- DOM Elements: Register Form ---
  const registerForm = document.getElementById('registerForm');
  const registerName = document.getElementById('registerName');
  const registerEmail = document.getElementById('registerEmail');
  const registerPassword = document.getElementById('registerPassword');
  const registerConfirmPassword = document.getElementById('registerConfirmPassword');
  const btnRegisterSubmit = document.getElementById('btnRegisterSubmit');
  const registerAlert = document.getElementById('registerAlert');
  const registerAlertText = document.getElementById('registerAlertText');
  const registerNameError = document.getElementById('registerNameError');
  const registerEmailError = document.getElementById('registerEmailError');
  const registerPasswordError = document.getElementById('registerPasswordError');
  const registerConfirmPasswordError = document.getElementById('registerConfirmPasswordError');
  const btnToggleRegisterPassword = document.getElementById('btnToggleRegisterPassword');
  const eyeIconRegister = document.getElementById('eyeIconRegister');

  // --- DOM Elements: Forgot Password Modal ---
  const linkForgotPassword = document.getElementById('linkForgotPassword');
  const forgotModalOverlay = document.getElementById('forgotModalOverlay');
  const btnForgotClose = document.getElementById('btnForgotClose');
  const forgotStep1 = document.getElementById('forgotStep1');
  const forgotStep2 = document.getElementById('forgotStep2');
  const forgotFormStep1 = document.getElementById('forgotFormStep1');
  const forgotEmail = document.getElementById('forgotEmail');
  const forgotEmailError = document.getElementById('forgotEmailError');
  const btnSendResetCode = document.getElementById('btnSendResetCode');
  const forgotAlert1 = document.getElementById('forgotAlert1');
  const forgotAlertText1 = document.getElementById('forgotAlertText1');

  const forgotFormStep2 = document.getElementById('forgotFormStep2');
  const displayForgotEmail = document.getElementById('displayForgotEmail');
  const forgotCode = document.getElementById('forgotCode');
  const forgotCodeError = document.getElementById('forgotCodeError');
  const forgotNewPassword = document.getElementById('forgotNewPassword');
  const forgotNewPasswordError = document.getElementById('forgotNewPasswordError');
  const btnConfirmReset = document.getElementById('btnConfirmReset');
  const forgotAlert2 = document.getElementById('forgotAlert2');
  const forgotAlertText2 = document.getElementById('forgotAlertText2');

  // --- DOM Elements: Demo Pills ---
  const demoUserPill = document.getElementById('demoUserPill');
  const demoAdminPill = document.getElementById('demoAdminPill');

  // ========================================================
  // 1. PASSWORD VISIBILITY TOGGLE HELPER
  // ========================================================
  function setupPasswordToggle(button, input, iconSvg) {
    if (!button || !input) return;
    let visible = false;

    button.addEventListener('click', () => {
      visible = !visible;
      input.type = visible ? 'text' : 'password';
      button.setAttribute('aria-label', visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');

      if (visible) {
        // Eye-off icon (slash through)
        iconSvg.innerHTML = `
          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
          <line x1="1" y1="1" x2="23" y2="23"></line>
        `;
      } else {
        // Normal Eye icon
        iconSvg.innerHTML = `
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        `;
      }
    });
  }

  setupPasswordToggle(btnToggleLoginPassword, loginPassword, eyeIconLogin);
  setupPasswordToggle(btnToggleRegisterPassword, registerPassword, eyeIconRegister);

  // ========================================================
  // 2. SWITCH VIEW: LOGIN <-> REGISTER
  // ========================================================
  linkSwitchToRegister?.addEventListener('click', () => {
    loginView.style.display = 'none';
    registerView.style.display = 'block';
    hideAlert(loginAlert);
    registerName?.focus();
  });

  linkSwitchToLogin?.addEventListener('click', () => {
    registerView.style.display = 'none';
    loginView.style.display = 'block';
    hideAlert(registerAlert);
    loginIdentifier?.focus();
  });

  // Check URL hash for direct register view #register
  if (window.location.hash === '#register') {
    loginView.style.display = 'none';
    registerView.style.display = 'block';
  }

  // ========================================================
  // 3. ONE-CLICK DEMO ACCOUNTS FILL
  // ========================================================
  demoUserPill?.addEventListener('click', () => {
    loginIdentifier.value = 'antran@cinestream.vn';
    loginPassword.value = '123456';
    clearInputError(loginIdentifier, loginIdentifierError);
    clearInputError(loginPassword, loginPasswordError);
    hideAlert(loginAlert);
    window.showToast?.('Đã điền thông tin tài khoản An Tran (VIP)!', 'info');
  });

  demoAdminPill?.addEventListener('click', () => {
    loginIdentifier.value = 'admin@cinestream.vn';
    loginPassword.value = 'admin123';
    clearInputError(loginIdentifier, loginIdentifierError);
    clearInputError(loginPassword, loginPasswordError);
    hideAlert(loginAlert);
    window.showToast?.('Đã điền thông tin tài khoản Quản Trị Viên (Admin)!', 'info');
  });

  // ========================================================
  // 4. VALIDATION HELPERS & ERROR DISPLAY
  // ========================================================
  function showInputError(input, errorEl, msg) {
    input.classList.add('is-invalid');
    if (errorEl) {
      const msgSpan = errorEl.querySelector('.error-msg');
      if (msgSpan && msg) msgSpan.textContent = msg;
      errorEl.classList.add('show');
    }
  }

  function clearInputError(input, errorEl) {
    input.classList.remove('is-invalid');
    if (errorEl) errorEl.classList.remove('show');
  }

  function showAlert(alertEl, textEl, message, isSuccess = false) {
    if (!alertEl || !textEl) return;
    textEl.textContent = message;
    alertEl.className = `auth-alert show ${isSuccess ? 'auth-alert-success' : 'auth-alert-error'}`;
    const icon = alertEl.querySelector('span:first-child');
    if (icon) icon.textContent = isSuccess ? '✓' : '⚠️';
  }

  function hideAlert(alertEl) {
    if (alertEl) alertEl.className = 'auth-alert';
  }

  function setButtonLoading(button, isLoading, originalText = 'Đăng Nhập') {
    const textSpan = button.querySelector('.btn-text');
    const spinner = button.querySelector('.auth-spinner');
    if (isLoading) {
      button.disabled = true;
      if (textSpan) textSpan.textContent = 'Đang xử lý...';
      if (spinner) spinner.style.display = 'inline-block';
    } else {
      button.disabled = false;
      if (textSpan) textSpan.textContent = originalText;
      if (spinner) spinner.style.display = 'none';
    }
  }

  // Clear errors when typing
  [loginIdentifier, loginPassword].forEach(input => {
    input?.addEventListener('input', () => {
      clearInputError(input, input === loginIdentifier ? loginIdentifierError : loginPasswordError);
      hideAlert(loginAlert);
    });
  });

  [registerName, registerEmail, registerPassword, registerConfirmPassword].forEach(input => {
    input?.addEventListener('input', () => {
      let errEl = null;
      if (input === registerName) errEl = registerNameError;
      else if (input === registerEmail) errEl = registerEmailError;
      else if (input === registerPassword) errEl = registerPasswordError;
      else if (input === registerConfirmPassword) errEl = registerConfirmPasswordError;
      clearInputError(input, errEl);
      hideAlert(registerAlert);
    });
  });

  // ========================================================
  // 5. LOGIN FORM SUBMISSION
  // ========================================================
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(loginAlert);

    const identifierVal = loginIdentifier.value.trim();
    const passwordVal = loginPassword.value;
    const rememberMe = loginRememberMe.checked;

    let hasError = false;

    // Validate Identifier
    if (!identifierVal) {
      showInputError(loginIdentifier, loginIdentifierError, 'Vui lòng nhập email hoặc tên tài khoản.');
      hasError = true;
    } else {
      clearInputError(loginIdentifier, loginIdentifierError);
    }

    // Validate Password
    if (!passwordVal) {
      showInputError(loginPassword, loginPasswordError, 'Vui lòng nhập mật khẩu.');
      hasError = true;
    } else {
      clearInputError(loginPassword, loginPasswordError);
    }

    if (hasError) return;

    // Execute Login Request
    setButtonLoading(btnLoginSubmit, true, 'Đăng Nhập');

    try {
      const result = await window.CineAuth.login(identifierVal, passwordVal, rememberMe);

      if (!result.success) {
        setButtonLoading(btnLoginSubmit, false, 'Đăng Nhập');
        showAlert(loginAlert, loginAlertText, result.error || 'Thông tin đăng nhập không hợp lệ.');
        // Clear password on failure for security
        loginPassword.value = '';
        loginPassword.focus();
        return;
      }

      // Success
      showAlert(loginAlert, loginAlertText, `Đăng nhập thành công! Đang chuyển hướng...`, true);
      window.showToast?.(`Chào mừng ${result.user.name} gia nhập rạp phim CineStream!`, 'success');
      try {
        sessionStorage.setItem('cinestream_welcome_toast', `Chào mừng ${result.user.name} đã đăng nhập thành công!`);
      } catch (e) {}

      setTimeout(() => {
        let dest = redirectUrl;
        if (result.user.role === 'admin' && (!redirectUrl || redirectUrl === 'index.html')) {
          dest = 'admin.html';
        } else if (!dest || dest.includes('login.html')) {
          dest = 'index.html';
        }
        window.location.href = dest;
      }, 400);

    } catch (err) {
      setButtonLoading(btnLoginSubmit, false, 'Đăng Nhập');
      showAlert(loginAlert, loginAlertText, 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại đường truyền.');
    }
  });

  // ========================================================
  // 6. REGISTER FORM SUBMISSION
  // ========================================================
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(registerAlert);

    const nameVal = registerName.value.trim();
    const emailVal = registerEmail.value.trim();
    const passwordVal = registerPassword.value;
    const confirmVal = registerConfirmPassword.value;

    let hasError = false;

    if (!nameVal) {
      showInputError(registerName, registerNameError, 'Vui lòng nhập họ và tên của bạn.');
      hasError = true;
    } else {
      clearInputError(registerName, registerNameError);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailVal || !emailRegex.test(emailVal)) {
      showInputError(registerEmail, registerEmailError, 'Định dạng email không hợp lệ (Ví dụ: name@gmail.com).');
      hasError = true;
    } else {
      clearInputError(registerEmail, registerEmailError);
    }

    if (!passwordVal || passwordVal.length < 6) {
      showInputError(registerPassword, registerPasswordError, 'Mật khẩu phải chứa ít nhất 6 ký tự.');
      hasError = true;
    } else {
      clearInputError(registerPassword, registerPasswordError);
    }

    if (confirmVal !== passwordVal) {
      showInputError(registerConfirmPassword, registerConfirmPasswordError, 'Mật khẩu xác nhận không khớp.');
      hasError = true;
    } else {
      clearInputError(registerConfirmPassword, registerConfirmPasswordError);
    }

    if (hasError) return;

    setButtonLoading(btnRegisterSubmit, true, 'Đăng Ký Tài Khoản');

    try {
      const result = await window.CineAuth.register(nameVal, emailVal, passwordVal);

      if (!result.success) {
        setButtonLoading(btnRegisterSubmit, false, 'Đăng Ký Tài Khoản');
        showAlert(registerAlert, registerAlertText, result.error || 'Đăng ký tài khoản không thành công.');
        return;
      }

      showAlert(registerAlert, registerAlertText, 'Tạo tài khoản thành công! Đang chuyển hướng...', true);
      window.showToast?.('Đăng ký tài khoản thành công!', 'success');
      try {
        sessionStorage.setItem('cinestream_welcome_toast', `Chào mừng ${result.user.name} gia nhập CineStream!`);
      } catch (e) {}

      setTimeout(() => {
        let dest = redirectUrl;
        if (result.user.role === 'admin' && (!redirectUrl || redirectUrl === 'index.html')) {
          dest = 'admin.html';
        } else if (!dest || dest.includes('login.html')) {
          dest = 'index.html';
        }
        window.location.href = dest;
      }, 400);

    } catch (err) {
      setButtonLoading(btnRegisterSubmit, false, 'Đăng Ký Tài Khoản');
      showAlert(registerAlert, registerAlertText, 'Lỗi kết nối máy chủ khi tạo tài khoản.');
    }
  });

  // ========================================================
  // 7. FORGOT PASSWORD MODAL FLOW
  // ========================================================
  function openForgotModal() {
    forgotModalOverlay.classList.add('show');
    forgotStep1.style.display = 'block';
    forgotStep2.style.display = 'none';
    hideAlert(forgotAlert1);
    hideAlert(forgotAlert2);
    // Autofill email from login form if available
    if (loginIdentifier.value.includes('@')) {
      forgotEmail.value = loginIdentifier.value.trim();
    }
    setTimeout(() => forgotEmail.focus(), 150);
  }

  function closeForgotModal() {
    forgotModalOverlay.classList.remove('show');
    hideAlert(forgotAlert1);
    hideAlert(forgotAlert2);
  }

  linkForgotPassword?.addEventListener('click', openForgotModal);
  btnForgotClose?.addEventListener('click', closeForgotModal);
  forgotModalOverlay?.addEventListener('click', (e) => {
    if (e.target === forgotModalOverlay) closeForgotModal();
  });

  // ESC key to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && forgotModalOverlay?.classList.contains('show')) {
      closeForgotModal();
    }
  });

  // Step 1: Request OTP
  forgotFormStep1?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(forgotAlert1);
    const email = forgotEmail.value.trim();

    if (!email || !email.includes('@')) {
      showInputError(forgotEmail, forgotEmailError, 'Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    clearInputError(forgotEmail, forgotEmailError);

    setButtonLoading(btnSendResetCode, true, 'Gửi Mã Xác Thực');

    try {
      const result = await window.CineAuth.forgotPassword(email);
      setButtonLoading(btnSendResetCode, false, 'Gửi Mã Xác Thực');

      if (!result.success) {
        showAlert(forgotAlert1, forgotAlertText1, result.error || 'Không tìm thấy tài khoản với email này.');
        return;
      }

      // Transition to Step 2
      forgotStep1.style.display = 'none';
      forgotStep2.style.display = 'block';
      displayForgotEmail.textContent = email;

      // In local/demo mode, fill in code and show alert with OTP
      if (result.data && result.data.code) {
        forgotCode.value = result.data.code;
        showAlert(forgotAlert2, forgotAlertText2, `Mã OTP xác thực mẫu: ${result.data.code} (Hệ thống đã tự điền để bạn thử nghiệm).`, true);
      }

      setTimeout(() => forgotNewPassword.focus(), 150);

    } catch (err) {
      setButtonLoading(btnSendResetCode, false, 'Gửi Mã Xác Thực');
      showAlert(forgotAlert1, forgotAlertText1, 'Lỗi máy chủ khi gửi mã xác thực.');
    }
  });

  // Step 2: Confirm OTP & Set New Password
  forgotFormStep2?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(forgotAlert2);

    const email = displayForgotEmail.textContent.trim();
    const code = forgotCode.value.trim();
    const newPassword = forgotNewPassword.value;

    let hasError = false;

    if (!code || code.length !== 6) {
      showInputError(forgotCode, forgotCodeError, 'Mã xác thực gồm đúng 6 chữ số.');
      hasError = true;
    } else {
      clearInputError(forgotCode, forgotCodeError);
    }

    if (!newPassword || newPassword.length < 6) {
      showInputError(forgotNewPassword, forgotNewPasswordError, 'Mật khẩu mới phải có tối thiểu 6 ký tự.');
      hasError = true;
    } else {
      clearInputError(forgotNewPassword, forgotNewPasswordError);
    }

    if (hasError) return;

    setButtonLoading(btnConfirmReset, true, 'Xác Nhận Đổi Mật Khẩu');

    try {
      const result = await window.CineAuth.resetPassword(email, code, newPassword);
      setButtonLoading(btnConfirmReset, false, 'Xác Nhận Đổi Mật Khẩu');

      if (!result.success) {
        showAlert(forgotAlert2, forgotAlertText2, result.error || 'Đặt lại mật khẩu thất bại.');
        return;
      }

      // Success: Close modal, switch to login view, fill credentials
      closeForgotModal();
      loginIdentifier.value = email;
      loginPassword.value = '';
      showAlert(loginAlert, loginAlertText, 'Đổi mật khẩu thành công! Hãy đăng nhập bằng mật khẩu mới của bạn.', true);
      window.showToast?.('Khôi phục mật khẩu thành công!', 'success');
      loginPassword.focus();

    } catch (err) {
      setButtonLoading(btnConfirmReset, false, 'Xác Nhận Đổi Mật Khẩu');
      showAlert(forgotAlert2, forgotAlertText2, 'Lỗi kết nối khi cập nhật mật khẩu.');
    }
  });
});
