<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nabta Afro - سوق زراعي متكامل ولوحة التاجر (Testnet)</title>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
  <script src="https://sdk.minepi.com/pi-sdk.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
  <style>
    :root {
      --primary: #8E44AD;
      --primary-dark: #6F3C9B;
      --purple-light: #f3e8fa;
      --secondary: #27ae60;
      --secondary-dark: #1e8449;
      --green-light: #e8f8ef;
      --bg-light: #F8F9FA;
      --card-bg: #FFFFFF;
      --text-main: #2C3E50;
      --text-muted: #7F8C8D;
      --chip-inactive: #E6E6FA;
      --danger: #e74c3c;
      --danger-bg: #fdecea;
      --warning-bg: #fff8e6;
      --warning-text: #b45309;
      --info: #2980b9;
      --info-bg: #ebf5fb;
      --border-color: #e6e8ec;
      --border: #E5E7EB;
      --radius: 14px;
      --shadow: 0 4px 14px rgba(44, 62, 80, 0.06);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: 'Cairo', sans-serif;
      -webkit-tap-highlight-color: transparent;
    }

    body {
      background-color: #e9ecef;
      display: flex;
      justify-content: center;
      min-height: 100vh;
    }

    .app-container {
      width: 100%;
      max-width: 440px;
      background-color: var(--bg-light);
      min-height: 100vh;
      position: relative;
      padding-bottom: 96px;
      box-shadow: 0 0 25px rgba(0, 0, 0, 0.12);
      overflow-x: hidden;
    }

    .ltr-inline {
      direction: ltr;
      unicode-bidi: isolate;
      display: inline-block;
      font-family: monospace, 'Cairo', sans-serif;
    }

    .top-header {
      position: sticky;
      top: 0;
      z-index: 100;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: #FFFFFF;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 10px rgba(142, 68, 173, 0.25);
    }

    .top-header .logo {
      font-size: 19px;
      font-weight: 800;
      letter-spacing: 0.4px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .back-btn {
      position: absolute;
      right: 14px;
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: #FFFFFF;
      padding: 5px 11px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      display: none;
    }

    .orders-badge {
      position: absolute;
      left: 14px;
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.35);
      border-radius: 16px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }

    .pi-wallet-bar {
      background: #fef9e7;
      border-bottom: 1px solid #f7dc6f;
      padding: 8px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 11.5px;
      font-weight: 700;
      color: #9a7d0a;
    }

    .pi-wallet-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .pi-connect-btn {
      background: var(--secondary);
      color: #fff;
      border: none;
      border-radius: 12px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
    }

    .pi-connect-btn.connected {
      background: var(--secondary-dark);
    }

    .alerts-history-btn {
      background: #ffffff;
      color: var(--primary);
      border: 1px solid #dcc6ea;
      border-radius: 12px;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
    }

    .alert-pill-badge {
      background: var(--danger);
      color: #ffffff;
      border-radius: 999px;
      padding: 1px 6px;
      font-size: 10px;
      font-weight: 800;
      line-height: 1.3;
      display: inline-block;
    }

    .top-header .alert-pill-badge {
      background: #ffeb3b;
      color: #2c3e50;
    }

    .live-alert-toast {
      position: fixed;
      top: 64px;
      left: 50%;
      transform: translate(-50%, -16px);
      width: calc(100% - 32px);
      max-width: 408px;
      background: #1f2937;
      color: #ffffff;
      border-right: 4px solid var(--secondary);
      border-radius: 14px;
      padding: 11px 13px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);
      z-index: 300;
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      opacity: 0;
      transition: opacity 0.2s ease, transform 0.2s ease;
    }

    .live-alert-toast.show {
      display: flex;
      opacity: 1;
      transform: translate(-50%, 0);
    }

    .live-alert-text {
      font-size: 12px;
      font-weight: 700;
      line-height: 1.45;
      flex: 1;
    }

    .live-alert-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .live-alert-open-btn {
      background: var(--secondary);
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 4px 9px;
      font-size: 11px;
      font-weight: 800;
      cursor: pointer;
    }

    .live-alert-dismiss {
      background: rgba(255, 255, 255, 0.14);
      color: #fff;
      border: none;
      border-radius: 8px;
      width: 24px;
      height: 24px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }

    .search-wrapper {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 14px 16px 8px;
    }

    .search-box {
      flex: 1;
      display: flex;
      align-items: center;
      background: #FFFFFF;
      border-radius: 25px;
      padding: 9px 14px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      border: 1px solid #ececec;
    }

    .search-box span {
      margin-left: 8px;
      font-size: 16px;
    }

    .search-box input {
      border: none;
      outline: none;
      width: 100%;
      font-size: 13px;
      color: var(--text-main);
      background: transparent;
    }

    .filter-btn {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background-color: var(--primary);
      color: #FFFFFF;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 3px 8px rgba(142, 68, 173, 0.3);
      transition: transform 0.2s;
    }

    .filter-panel {
      display: none;
      background: #FFFFFF;
      margin: 6px 16px 12px;
      padding: 14px;
      border-radius: 16px;
      border: 1px solid #e2d4ec;
      box-shadow: 0 4px 14px rgba(142, 68, 173, 0.1);
    }

    .filter-panel.open {
      display: block;
      animation: fadeIn 0.2s ease;
    }

    .filter-panel-title {
      font-size: 13.5px;
      font-weight: 800;
      color: var(--primary);
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .filter-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 10px;
    }

    .filter-actions {
      display: flex;
      gap: 8px;
      margin-top: 8px;
    }

    .btn-apply-filter {
      flex: 1;
      background: var(--primary);
      color: #fff;
      border: none;
      border-radius: 10px;
      padding: 8px;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
    }

    .btn-reset-filter {
      background: #f1f3f5;
      color: var(--text-main);
      border: none;
      border-radius: 10px;
      padding: 8px 12px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .section-title {
      font-size: 15.5px;
      font-weight: 800;
      color: var(--text-main);
      padding: 10px 16px 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .categories-strip {
      display: flex;
      gap: 12px;
      overflow-x: auto;
      padding: 8px 20px 12px;
      scroll-padding-inline: 20px;
      scrollbar-width: none;
    }

    .categories-strip::-webkit-scrollbar {
      display: none;
    }

    .category-item {
      flex: 0 0 74px;
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      transition: transform 0.25s ease;
      user-select: none;
    }

    .category-circle {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #8E44AD, #6F3C9B);
      color: #FFFFFF;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(111, 60, 155, 0.28);
      padding: 6px;
      text-align: center;
      border: 2.5px solid transparent;
    }

    .category-item.selected .category-circle,
    .category-item.active .category-circle {
      background: linear-gradient(135deg, #27ae60, #1e8449);
      border-color: var(--secondary);
      box-shadow: 0 0 0 3px rgba(39, 174, 96, 0.25);
    }

    .category-icon {
      font-size: 22px;
      line-height: 1.1;
    }

    .category-label {
      margin-top: 6px;
      font-size: 11.5px;
      font-weight: 700;
      color: var(--text-main);
      text-align: center;
      white-space: nowrap;
    }

    .products-two-col-grid,
    .subpage-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      padding: 0 16px 20px;
    }

    .product-card {
      background: var(--card-bg);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 3px 10px rgba(0,0,0,0.06);
      display: flex;
      flex-direction: column;
      border: 1px solid #f0f0f0;
    }

    .product-img {
      width: 100%;
      height: 120px;
      background: linear-gradient(135deg, #eafaf1, #f5eef8);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 44px;
      overflow: hidden;
      position: relative;
    }

    .product-img img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .product-info {
      padding: 10px 11px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      flex: 1;
    }

    .product-name {
      font-size: 13px;
      font-weight: 700;
      color: var(--text-main);
      line-height: 1.3;
    }

    .product-meta-line {
      font-size: 10.5px;
      color: var(--text-muted);
      line-height: 1.35;
    }

    .product-price {
      font-size: 13.5px;
      font-weight: 800;
      color: var(--secondary);
    }

    .card-actions {
      margin-top: auto;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-top: 4px;
    }

    .btn-buy {
      background-color: var(--secondary);
      color: #FFFFFF;
      border: none;
      border-radius: 10px;
      padding: 7px 10px;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
      text-align: center;
    }

    .btn-buy:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }

    .btn-details {
      background-color: var(--primary);
      color: #FFFFFF;
      border: none;
      border-radius: 10px;
      padding: 6px 10px;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      text-align: center;
    }

    .page {
      display: none;
      animation: fadeIn 0.25s ease;
    }

    .page.active {
      display: block;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .subpage-header {
      padding: 14px 16px 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .subpage-title {
      font-size: 18px;
      font-weight: 800;
      color: var(--primary);
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .details-card {
      background: var(--card-bg);
      margin: 10px 16px 20px;
      padding: 16px;
      border-radius: 18px;
      border: 1px solid var(--border-color);
      box-shadow: 0 3px 12px rgba(0, 0, 0, 0.05);
      font-size: 13px;
      color: var(--text-main);
      line-height: 1.65;
    }

    .details-hero-img {
      width: 100%;
      height: 200px;
      object-fit: cover;
      border-radius: 14px;
      display: block;
      margin-bottom: 12px;
    }

    .details-icon-box {
      font-size: 52px;
      text-align: center;
      padding: 18px;
      background: #f8f9fa;
      border-radius: 14px;
      margin-bottom: 12px;
    }

    .details-meta-row {
      margin-bottom: 7px;
      font-size: 13px;
    }

    .details-desc-box {
      margin-top: 10px;
      padding: 11px 12px;
      background: #f8f9fa;
      border-radius: 12px;
      border: 1px solid #ececec;
    }

    .my-orders-wrapper {
      padding: 8px 16px 24px;
    }

    .buyer-order-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 13px;
      margin-bottom: 12px;
      box-shadow: var(--shadow);
    }

    .buyer-order-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
    }

    .buyer-order-title {
      font-size: 13.5px;
      font-weight: 800;
      color: var(--text-main);
    }

    .buyer-order-total {
      font-size: 13.5px;
      font-weight: 800;
      color: var(--secondary);
    }

    .buyer-order-meta {
      font-size: 11.5px;
      color: var(--text-muted);
      line-height: 1.6;
      margin-bottom: 8px;
    }

    .buyer-qr-box {
      background: #faf7fc;
      border: 1px dashed var(--primary);
      border-radius: 12px;
      padding: 12px;
      font-size: 11.5px;
      color: var(--text-main);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      text-align: center;
    }

    .qr-canvas-box {
      background: #ffffff;
      padding: 10px;
      border-radius: 12px;
      border: 1px solid var(--border);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 156px;
      min-height: 156px;
    }

    .qr-code-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 5px 10px;
      font-size: 11.5px;
      font-weight: 800;
      color: var(--primary-dark);
      word-break: break-all;
    }

    .qr-copy-btn {
      background: var(--primary);
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 3px 8px;
      font-size: 10.5px;
      font-weight: 700;
      cursor: pointer;
      flex-shrink: 0;
    }

    .chips-bar {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 8px 16px 14px;
      scrollbar-width: none;
    }

    .chips-bar::-webkit-scrollbar {
      display: none;
    }

    .chip {
      flex: 0 0 auto;
      padding: 7px 15px;
      border-radius: 20px;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      border: 1.5px solid transparent;
      background-color: var(--chip-inactive);
      color: var(--text-main);
    }

    .chip.active {
      background-color: #FFFFFF;
      color: var(--primary);
      border-color: var(--primary);
      box-shadow: 0 2px 8px rgba(142, 68, 173, 0.2);
    }

    .community-meta {
      font-size: 11px;
      color: var(--text-muted);
    }

    .form-group {
      margin-bottom: 13px;
    }

    .form-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 5px;
    }

    .form-control {
      width: 100%;
      padding: 9px 12px;
      border-radius: 12px;
      border: 1.5px solid var(--border-color);
      font-size: 13px;
      color: var(--text-main);
      background-color: #fcfcfd;
      outline: none;
    }

    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.55);
      z-index: 200;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }

    .modal-backdrop.open {
      display: flex;
    }

    .modal-card {
      background: #fff;
      width: 100%;
      max-width: 400px;
      border-radius: 18px;
      padding: 16px;
      max-height: 85vh;
      overflow-y: auto;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }

    .modal-close {
      background: #f1f3f5;
      border: none;
      border-radius: 50%;
      width: 30px;
      height: 30px;
      font-weight: 800;
      cursor: pointer;
    }

    .alerts-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      background: #f8f9fa;
      border-radius: 12px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }

    .alerts-toolbar-actions {
      display: flex;
      gap: 6px;
    }

    .btn-mark-all-read {
      background: var(--primary);
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 4px 8px;
      font-size: 10.5px;
      font-weight: 700;
      cursor: pointer;
    }

    .btn-clear-read {
      background: #fdecea;
      color: var(--danger);
      border: 1px solid #f5c6cb;
      border-radius: 8px;
      padding: 4px 8px;
      font-size: 10.5px;
      font-weight: 700;
      cursor: pointer;
    }

    .alert-history-item {
      border: 1px solid #ececec;
      border-radius: 12px;
      padding: 10px;
      margin-bottom: 8px;
      background: #ffffff;
      cursor: pointer;
    }

    .alert-history-item.unread {
      background: #faf5ff;
      border-color: #d7bde2;
    }

    .alert-item-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: var(--text-muted);
      margin-bottom: 4px;
    }

    .alert-item-title {
      font-size: 12.5px;
      font-weight: 800;
      color: var(--text-main);
      margin-bottom: 2px;
    }

    .alert-item-body {
      font-size: 11.5px;
      color: var(--text-muted);
      line-height: 1.4;
    }

    .order-summary-box {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 10px 12px;
      margin: 10px 0;
      font-size: 12.5px;
    }

    .bottom-nav {
      position: fixed;
      bottom: 0;
      width: 100%;
      max-width: 440px;
      background: #FFFFFF;
      border-top: 1px solid #eaeaea;
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      padding: 7px 2px;
      z-index: 100;
      box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
    }

    .nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-size: 9.5px;
      font-weight: 700;
      color: var(--text-muted);
      cursor: pointer;
      background: none;
      border: none;
      padding: 2px 1px;
      border-radius: 8px;
      min-width: 0;
    }

    .nav-item.active {
      color: var(--primary);
    }

    .nav-item span:first-child {
      font-size: 16px;
      margin-bottom: 2px;
    }

    .nav-label-wrap {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }

    .nav-mini-badge {
      background: var(--secondary);
      color: #fff;
      border-radius: 999px;
      padding: 0 4px;
      font-size: 8.5px;
      font-weight: 800;
      line-height: 1.35;
    }

    .m-topbar {
      background: var(--card-bg);
      border-bottom: 1px solid var(--border);
      padding: 10px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .m-topbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    .m-avatar-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      background: none;
      border: none;
      cursor: pointer;
      text-align: right;
      min-width: 0;
    }

    .m-avatar-img {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid var(--primary);
      background: var(--purple-light);
      flex-shrink: 0;
    }

    .m-header-titles {
      min-width: 0;
    }

    .m-page-title {
      font-size: 14px;
      font-weight: 800;
      color: var(--text-main);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .m-store-name {
      font-size: 11.5px;
      color: var(--primary);
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .m-topbar-left {
      display: flex;
      align-items: center;
      gap: 6px;
      position: relative;
      flex-shrink: 0;
    }

    .m-icon-btn {
      position: relative;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg-light);
      color: var(--text-main);
      font-size: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .m-badge-count {
      position: absolute;
      top: -4px;
      left: -4px;
      min-width: 17px;
      height: 17px;
      padding: 0 4px;
      border-radius: 999px;
      background: var(--danger);
      color: #fff;
      font-size: 10px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .m-dropdown-menu {
      position: absolute;
      top: 40px;
      left: 0;
      width: 190px;
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
      display: none;
      flex-direction: column;
      z-index: 60;
      overflow: hidden;
    }

    .m-dropdown-menu.open {
      display: flex;
    }

    .m-dropdown-item {
      padding: 10px 12px;
      background: none;
      border: none;
      border-bottom: 1px solid #f1f3f5;
      text-align: right;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-main);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .m-dropdown-item:last-child {
      border-bottom: none;
      color: var(--danger);
    }

    .m-route-bar {
      padding: 6px 14px;
      font-size: 11px;
      color: var(--text-muted);
      background: #f1f3f7;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
    }

    .m-route-pill {
      direction: ltr;
      font-family: monospace;
      background: #fff;
      padding: 2px 7px;
      border-radius: 6px;
      border: 1px solid var(--border);
      color: var(--primary-dark);
      font-size: 10.5px;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .m-container {
      padding: 12px 14px 28px;
    }

    .m-section-block {
      margin-bottom: 16px;
    }

    .m-section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 9px;
      gap: 8px;
    }

    .m-section-title {
      font-size: 14px;
      font-weight: 800;
      color: var(--text-main);
    }

    .m-link-btn {
      background: none;
      border: none;
      color: var(--primary);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }

    .m-grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }

    .m-card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 12px;
      box-shadow: var(--shadow);
    }

    .m-kpi-label {
      font-size: 11.5px;
      color: var(--text-muted);
      font-weight: 600;
      margin-bottom: 5px;
    }

    .m-kpi-value {
      font-size: 17px;
      font-weight: 800;
      color: var(--text-main);
      margin-bottom: 5px;
    }

    .m-kpi-sub {
      font-size: 10.5px;
      font-weight: 700;
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      align-items: center;
    }

    .m-pos {
      color: var(--secondary-dark);
      background: var(--green-light);
      padding: 2px 7px;
      border-radius: 99px;
    }

    .m-warn {
      color: var(--warning-text);
      background: var(--warning-bg);
      padding: 2px 7px;
      border-radius: 99px;
    }

    .m-info-tag {
      color: var(--info);
      background: var(--info-bg);
      padding: 2px 7px;
      border-radius: 99px;
    }

    .m-btn {
      border: none;
      border-radius: 10px;
      padding: 8px 12px;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .m-btn-primary {
      background: var(--primary);
      color: #fff;
    }

    .m-btn-green {
      background: var(--secondary);
      color: #fff;
    }

    .m-btn-outline {
      background: #fff;
      color: var(--text-main);
      border: 1px solid var(--border);
    }

    .m-btn-sm {
      padding: 6px 10px;
      font-size: 11.5px;
      border-radius: 8px;
    }

    .m-btn-full {
      width: 100%;
    }

    .m-chart-box {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 10px;
      box-shadow: var(--shadow);
    }

    .m-chart-box canvas {
      width: 100%;
      height: 175px;
      display: block;
    }

    .m-h-scroll {
      display: flex;
      gap: 10px;
      overflow-x: auto;
      padding-bottom: 6px;
    }

    .m-top-prod-card {
      min-width: 155px;
      max-width: 165px;
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 9px;
      flex-shrink: 0;
      box-shadow: var(--shadow);
    }

    .m-top-prod-img {
      width: 100%;
      height: 80px;
      object-fit: cover;
      border-radius: 10px;
      background: var(--purple-light);
      margin-bottom: 7px;
    }

    .m-order-item {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 11px;
      margin-bottom: 9px;
      box-shadow: var(--shadow);
    }

    .m-status-badge {
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 99px;
      white-space: nowrap;
    }

    .m-st-pending {
      background: var(--warning-bg);
      color: var(--warning-text);
    }

    .m-st-completed {
      background: var(--green-light);
      color: var(--secondary-dark);
    }

    .m-prod-img-wrap {
      width: 56px;
      height: 56px;
      border-radius: 10px;
      background: var(--purple-light);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      flex-shrink: 0;
      font-size: 24px;
    }

    .m-prod-img-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .m-prod-actions {
      display: flex;
      gap: 6px;
      margin-top: 8px;
      flex-wrap: wrap;
    }

    .m-upload-box {
      border: 1.5px dashed var(--primary);
      background: #faf7fc;
      border-radius: 12px;
      padding: 10px;
      margin-bottom: 10px;
    }

    .m-upload-preview {
      width: 84px;
      height: 84px;
      border-radius: 10px;
      object-fit: cover;
      border: 1px solid var(--border);
      background: #fff;
      display: block;
    }

    .m-qr-verify-card {
      background: #faf7fc;
      border: 1.5px solid #dec7ef;
      border-radius: var(--radius);
      padding: 12px;
      margin-bottom: 10px;
      box-shadow: var(--shadow);
    }

    .m-qr-input-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }

    .m-qr-input-row .m-form-control {
      flex: 1;
      min-width: 0;
    }

    .m-qr-scanner-box {
      margin-bottom: 8px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid var(--border);
      background: #111827;
      display: none;
    }

    .m-qr-scanner-box.active {
      display: block;
    }

    .m-qr-scanner-box video {
      width: 100%;
      max-height: 200px;
      object-fit: cover;
      display: block;
    }

    .m-form-group {
      margin-bottom: 11px;
    }

    .m-form-label {
      display: block;
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 4px;
      color: var(--text-main);
    }

    .m-form-control {
      width: 100%;
      padding: 9px 11px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: #fff;
      font-size: 12.5px;
      color: var(--text-main);
    }

    .m-fab {
      position: fixed;
      bottom: 152px;
      left: calc(50% - 202px);
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      color: #fff;
      font-size: 22px;
      font-weight: 700;
      border: none;
      box-shadow: 0 8px 20px rgba(142, 68, 173, 0.35);
      display: none;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      z-index: 90;
    }

    @media (max-width: 440px) {
      .m-fab {
        left: 14px;
      }
    }

    .m-fab.visible {
      display: flex;
    }

    .m-subnav {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4px;
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 5px;
      margin-bottom: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.03);
    }

    .m-subnav-btn {
      border: none;
      background: none;
      border-radius: 10px;
      padding: 6px 2px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      font-size: 9.5px;
      font-weight: 800;
      color: var(--text-muted);
      cursor: pointer;
    }

    .m-subnav-btn span:first-child {
      font-size: 15px;
    }

    .m-subnav-btn.active {
      background: var(--purple-light);
      color: var(--primary-dark);
    }
  </style>
</head>
<body>
<div class="app-container">
  <div id="liveAlertToast" class="live-alert-toast" role="status" aria-live="polite">
    <div id="liveAlertText" class="live-alert-text"></div>
    <div class="live-alert-actions">
      <button type="button" id="liveAlertOpenBtn" class="live-alert-open-btn">عرض</button>
      <button type="button" class="live-alert-dismiss" onclick="dismissLiveAlert()" aria-label="إغلاق التنبيه">✕</button>
    </div>
  </div>

  <header class="top-header">
    <button class="back-btn" id="backBtn" onclick="goBackFromPage()">← عودة</button>
    <div class="logo">
      <span>Nabta Afro</span>
      <span id="headerAlertsBadge" class="alert-pill-badge" style="display:none;">0</span>
    </div>
    <button class="orders-badge" id="ordersBadgeBtn" onclick="navigateTo('my-orders')">🧾 طلباتي (<span id="ordersCount">0</span>)</button>
  </header>

  <div class="pi-wallet-bar">
    <span id="piWalletStatus">⚠️ شبكة التست (Testnet): غير متصل</span>
    <div class="pi-wallet-actions">
      <button type="button" class="alerts-history-btn" id="alertsHistoryBtn" onclick="openAlertsHistoryModal()">
        🔔 التنبيهات<span id="barAlertsBadge" class="alert-pill-badge" style="display:none;">0</span>
      </button>
      <button type="button" class="pi-connect-btn" id="piConnectBtn" onclick="connectPiTestnet()">ربط محفظة Pi</button>
    </div>
  </div>

  <main id="page-home" class="page active">
    <div class="search-wrapper">
      <div class="search-box">
        <span>🔍</span>
        <input type="text" id="searchInput" placeholder="ابحث عن بذور، مواشي، أسمدة، أو موقع..." oninput="applyFilters()">
      </div>
      <button class="filter-btn" title="تصفية النتائج" onclick="toggleFilterPanel()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line>
          <line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line>
          <line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line>
          <line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line>
          <line x1="17" y1="16" x2="23" y2="16"></line>
        </svg>
      </button>
    </div>

    <div class="filter-panel" id="filterPanel">
      <div class="filter-panel-title">
        <span>تصفية المنتجات</span>
        <span style="font-size: 11px; color: var(--text-muted); cursor: pointer;" onclick="toggleFilterPanel()">إغلاق ✕</span>
      </div>
      <div class="filter-grid">
        <div>
          <label class="form-label" for="filterCategory">الصنف</label>
          <select id="filterCategory" class="form-control" onchange="syncCategoryHighlight(); applyFilters();">
            <option value="all">كل الأصناف</option>
            <option value="plants">🌱 النباتات</option>
            <option value="animals">🐄 الحيوانات</option>
            <option value="inputs">💧 المدخلات</option>
            <option value="auctions">📣 المزادات</option>
            <option value="services">🛠️ الخدمات</option>
          </select>
        </div>
        <div>
          <label class="form-label" for="filterMaxPrice">أقصى سعر (π)</label>
          <input type="number" step="0.01" id="filterMaxPrice" class="form-control" placeholder="مثال: 100" oninput="applyFilters()">
        </div>
      </div>
      <div>
        <label class="form-label" for="filterLocation">الموقع الجغرافي</label>
        <input type="text" id="filterLocation" class="form-control" placeholder="مثال: حدائق أكتوبر، الفيوم..." oninput="applyFilters()">
      </div>
      <div class="filter-actions">
        <button type="button" class="btn-apply-filter" onclick="toggleFilterPanel()">تطبيق</button>
        <button type="button" class="btn-reset-filter" onclick="resetFilters()">إعادة ضبط</button>
      </div>
    </div>

    <div class="section-title">
      <span>أقسام السوق</span>
      <span style="font-size: 11.5px; color: var(--secondary); cursor: pointer;" onclick="resetFilters()">الكل</span>
    </div>
    <div class="categories-strip">
      <div class="category-item" id="cat-btn-plants" onclick="filterHomeByCategory('plants')">
        <div class="category-circle"><span class="category-icon">🌱</span></div>
        <span class="category-label">النباتات</span>
      </div>
      <div class="category-item" id="cat-btn-animals" onclick="filterHomeByCategory('animals')">
        <div class="category-circle"><span class="category-icon">🐄</span></div>
        <span class="category-label">الحيوانات</span>
      </div>
      <div class="category-item" id="cat-btn-inputs" onclick="filterHomeByCategory('inputs')">
        <div class="category-circle"><span class="category-icon">💧</span></div>
        <span class="category-label">المدخلات</span>
      </div>
      <div class="category-item" id="cat-btn-auctions" onclick="filterHomeByCategory('auctions')">
        <div class="category-circle"><span class="category-icon">📣</span></div>
        <span class="category-label">المزادات</span>
      </div>
      <div class="category-item" id="cat-btn-services" onclick="filterHomeByCategory('services')">
        <div class="category-circle"><span class="category-icon">🛠️</span></div>
        <span class="category-label">الخدمات</span>
      </div>
      <div class="category-item" id="cat-btn-community" onclick="navigateTo('community')">
        <div class="category-circle"><span class="category-icon">🤝</span></div>
        <span class="category-label">المجتمع</span>
      </div>
    </div>

    <div class="section-title">
      <span id="homeProductsTitle">منتجات السوق</span>
      <span id="homeSubpageLink" style="font-size: 11.5px; color: var(--primary); cursor: pointer;" onclick="openSelectedSubpage()">الأقسام الفرعية</span>
    </div>

    <div class="products-two-col-grid" id="homeProductsGrid"></div>
  </main>

  <section id="page-my-orders" class="page">
    <div class="subpage-header">
      <h2 class="subpage-title">🧾 طلباتي</h2>
      <button type="button" class="btn-reset-filter" onclick="goBackFromPage()">رجوع</button>
    </div>
    <div class="my-orders-wrapper" id="myOrdersPageBody"></div>
  </section>

  <section id="page-product-details" class="page">
    <div class="subpage-header">
      <h2 class="subpage-title" id="detailsPageTitle">تفاصيل المنتج</h2>
      <button type="button" class="btn-reset-filter" onclick="goBackFromPage()">رجوع</button>
    </div>
    <div class="details-card" id="productDetailsBody"></div>
  </section>

  <section id="page-plants" class="page">
    <div class="subpage-header"><h2 class="subpage-title">المنتجات النباتية 🌱</h2></div>
    <div class="chips-bar" id="chips-plants"></div>
    <div class="subpage-grid" id="grid-plants"></div>
  </section>

  <section id="page-animals" class="page">
    <div class="subpage-header"><h2 class="subpage-title">الحيوانات 🐄</h2></div>
    <div class="chips-bar" id="chips-animals"></div>
    <div class="subpage-grid" id="grid-animals"></div>
  </section>

  <section id="page-inputs" class="page">
    <div class="subpage-header"><h2 class="subpage-title">المدخلات 💧</h2></div>
    <div class="chips-bar" id="chips-inputs"></div>
    <div class="subpage-grid" id="grid-inputs"></div>
  </section>

  <section id="page-auctions" class="page">
    <div class="subpage-header"><h2 class="subpage-title">المزادات 📣</h2></div>
    <div class="chips-bar" id="chips-auctions"></div>
    <div class="subpage-grid" id="grid-auctions"></div>
  </section>

  <section id="page-services" class="page">
    <div class="subpage-header"><h2 class="subpage-title">الخدمات الزراعية 🛠️</h2></div>
    <div class="chips-bar" id="chips-services"></div>
    <div class="subpage-grid" id="grid-services"></div>
  </section>

  <section id="page-community" class="page">
    <div class="subpage-header"><h2 class="subpage-title">المجتمع الزراعي 🤝</h2></div>
    <div class="chips-bar" id="chips-community"></div>
    <div class="subpage-grid" id="grid-community"></div>
  </section>

  <section id="page-merchant" class="page">
    <div class="m-topbar">
      <div class="m-topbar-right">
        <button type="button" class="m-avatar-btn" onclick="mOpenProfileModal()" title="تعديل الملف الشخصي">
          <img id="mHeaderAvatar" class="m-avatar-img" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&q=80" alt="صورة التاجر" />
          <div class="m-header-titles">
            <div id="mHeaderPageTitle" class="m-page-title">لوحة تحكم التاجر</div>
            <div id="mHeaderStoreName" class="m-store-name">مزرعة النخيل والخيرات</div>
          </div>
        </button>
      </div>

      <div class="m-topbar-left">
        <button type="button" class="m-icon-btn" onclick="mOpenNotificationsModal()" title="إشعارات التاجر">
          🔔
          <span id="mNotifBadge" class="m-badge-count">3</span>
        </button>

        <button type="button" class="m-icon-btn" onclick="mToggleMoreMenu(event)" title="خيارات إضافية">⋮</button>
        <div id="mMoreMenu" class="m-dropdown-menu">
          <button type="button" class="m-dropdown-item" onclick="mNavigate('settings'); mCloseMoreMenu();">⚙️ إعدادات سريعة</button>
          <button type="button" class="m-dropdown-item" onclick="mOpenActivityModal(); mCloseMoreMenu();">📋 سجل الأنشطة</button>
          <button type="button" class="m-dropdown-item" onclick="mLogoutDemo(); mCloseMoreMenu();">🚪 تسجيل الخروج</button>
        </div>
      </div>
    </div>

    <div class="m-route-bar">
      <span id="mDraftIndicator">Supabase: متصل بالمزامنة السحابية</span>
      <span id="mRoutePath" class="m-route-pill">/merchant-dashboard</span>
    </div>

    <div class="m-container">
      <div class="m-subnav">
        <button type="button" class="m-subnav-btn active" data-mroute="dashboard" onclick="mNavigate('dashboard')">
          <span>📊</span><span>الرئيسية</span>
        </button>
        <button type="button" class="m-subnav-btn" data-mroute="products" onclick="mNavigate('products')">
          <span>🌿</span><span>المنتجات</span>
        </button>
        <button type="button" class="m-subnav-btn" data-mroute="revenues" onclick="mNavigate('revenues')">
          <span>💰</span><span>الأرباح</span>
        </button>
        <button type="button" class="m-subnav-btn" data-mroute="settings" onclick="mNavigate('settings')">
          <span>⚙️</span><span>الإعدادات</span>
        </button>
      </div>

      <div id="merchantSubApp"></div>
    </div>

    <button type="button" id="mFabAddProduct" class="m-fab" onclick="mNavigate('add-product')" title="إضافة منتج جديد">+</button>
  </section>

  <nav class="bottom-nav">
    <button class="nav-item active" id="nav-home" onclick="navigateTo('home')">
      <span>🏠</span><span class="nav-label-wrap">السوق</span>
    </button>
    <button class="nav-item" id="nav-my-orders" onclick="navigateTo('my-orders')">
      <span>🧾</span>
      <span class="nav-label-wrap">طلباتي <span id="bottomOrdersBadge" class="nav-mini-badge">0</span></span>
    </button>
    <button class="nav-item" id="nav-auctions" onclick="navigateTo('auctions')">
      <span>📣</span><span class="nav-label-wrap">المزادات</span>
    </button>
    <button class="nav-item" id="nav-services" onclick="navigateTo('services')">
      <span>🛠️</span><span class="nav-label-wrap">الخدمات</span>
    </button>
    <button class="nav-item" id="nav-merchant" onclick="navigateTo('merchant')">
      <span>🏪</span><span class="nav-label-wrap">التاجر</span>
    </button>
    <button class="nav-item" id="nav-community" onclick="navigateTo('community')">
      <span>🤝</span><span class="nav-label-wrap">المجتمع</span>
    </button>
  </nav>
</div>

<div class="modal-backdrop" id="qrModal" onclick="closeModalById('qrModal', event)">
  <div class="modal-card" onclick="event.stopPropagation()">
    <div class="modal-header">
      <h3 style="font-size: 15.5px; font-weight: 800; color: var(--primary);">تأكيد التسليم وتحرير الضمان (QR)</h3>
      <button class="modal-close" onclick="closeQrModal()">✕</button>
    </div>
    <div class="form-group">
      <label class="form-label" for="qrCodeInput">
        <span>رمز التحقق / QR للطلب</span>
        <button type="button" class="m-btn m-btn-outline m-btn-sm" onclick="toggleQrCameraScanner('modal')">📷 مسح QR</button>
      </label>
      <input type="text" class="form-control ltr-inline" id="qrCodeInput" placeholder="أدخل رمز التسليم أو نتيجة مسح QR">
    </div>
    <div id="modalQrScannerBox" class="m-qr-scanner-box">
      <video id="modalQrVideo" playsinline muted></video>
      <div style="padding:6px 10px;display:flex;justify-content:space-between;align-items:center;background:#1f2937;color:#fff;font-size:11px;">
        <span id="modalQrScanStatus">وجّه الكاميرا نحو رمز QR...</span>
        <button type="button" class="m-btn m-btn-outline m-btn-sm" onclick="stopQrCameraScanner()">إيقاف</button>
      </div>
    </div>
    <p class="product-meta-line" style="margin-bottom:12px;">بتأكيد التسليم يتم تحديث حالة الطلب في قاعدة البيانات ونقل المستحقات بعد خصم العمولة (5%).</p>
    <div style="display:flex;gap:8px;">
      <button type="button" class="btn-buy" style="flex:1;padding:9px;" onclick="confirmEscrowQrDelivery('qrCodeInput')">تأكيد التسليم</button>
      <button type="button" class="btn-reset-filter" onclick="closeQrModal()">إغلاق</button>
    </div>
  </div>
</div>

<div class="modal-backdrop" id="alertsHistoryModal" onclick="closeModalById('alertsHistoryModal', event)">
  <div class="modal-card" onclick="event.stopPropagation()">
    <div class="modal-header">
      <h3 style="font-size: 16px; font-weight: 800; color: var(--primary);">🔔 سجل التنبيهات</h3>
      <button class="modal-close" onclick="closeModalById('alertsHistoryModal')">✕</button>
    </div>
    <div class="alerts-toolbar">
      <span id="alertsUnreadSummary" style="font-size: 11px; font-weight: 700; color: var(--text-muted);">غير مقروء: 0</span>
      <div class="alerts-toolbar-actions">
        <button type="button" class="btn-mark-all-read" id="markAllReadBtn" onclick="markAllAlertsAsRead()">✓ تعليم الكل كمقروء</button>
        <button type="button" class="btn-clear-read" id="clearReadBtn" onclick="clearReadAlerts()">🗑️ مسح المقروءة</button>
      </div>
    </div>
    <div id="alertsHistoryList"></div>
  </div>
</div>

<div class="modal-backdrop" id="buyModal" onclick="closeModalById('buyModal', event)">
  <div class="modal-card" onclick="event.stopPropagation()">
    <div class="modal-header">
      <h3 style="font-size: 15.5px; font-weight: 800; color: var(--secondary);">🛒 الدفع بمحفظة Pi (Testnet)</h3>
      <button class="modal-close" onclick="closeModalById('buyModal')">✕</button>
    </div>
    <form id="buyForm" onsubmit="confirmPurchaseWithPi(event)">
      <div class="order-summary-box" id="buySummary"></div>
      <div class="form-group">
        <label class="form-label" for="buyQty"><span>الكمية المطلوبة *</span></label>
        <input type="number" id="buyQty" class="form-control" min="1" value="1" oninput="updateBuyTotal()" required>
      </div>
      <div class="form-group">
        <label class="form-label" for="buyAddress"><span>عنوان التسليم *</span></label>
        <input type="text" id="buyAddress" class="form-control" placeholder="مثال: مساكن دهشور، حدائق أكتوبر" required>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:14px;margin-bottom:12px;">
        <span>الإجمالي المستحق (Testnet):</span>
        <span style="color:var(--secondary);" id="buyTotalPrice">0 π</span>
      </div>
      <button type="submit" id="piPaySubmitBtn" class="btn-buy" style="width:100%;padding:10px;font-size:13px;">
        π دفع تجريبي عبر Pi Testnet
      </button>
    </form>
  </div>
</div>

<div class="modal-backdrop" id="merchantModalBackdrop" onclick="mCloseModal(event)">
  <div class="modal-card" id="merchantModalBox" onclick="event.stopPropagation()"></div>
</div>

<script>
  const DEFAULT_SELLER_USERNAME = "nabta_merchant";

  let catalogItems = [
    {
      id: "seed-101",
      name: "فول سوداني نقاوة محمص",
      sellerUsername: "nabta_merchant",
      priceNum: 0.01,
      priceText: "0.01 π",
      category: "plants",
      chip: "البذور والحبوب",
      qty: "100 كجم",
      location: "حدائق أكتوبر",
      desc: "فول سوداني نقاوة ممتازة مفروز بعناية وجاهز للشحن.",
      photo: "https://images.unsplash.com/photo-1589927986089-35812388d1f4?auto=format&fit=crop&w=600&q=75"
    },
    {
      id: "seed-102",
      name: "طماطم مزرعة طازجة",
      sellerUsername: "nabta_merchant",
      priceNum: 0.02,
      priceText: "0.02 π",
      category: "plants",
      chip: "الفواكه والخضروات",
      qty: "50 كجم",
      location: "الفيوم",
      desc: "محصول طماطم مزرعة طازج عالي الجودة.",
      photo: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=75"
    },
    {
      id: "seed-201",
      name: "أبقار ومواشي مرعى طبيعي",
      sellerUsername: "nabta_merchant",
      priceNum: 1.5,
      priceText: "1.5 π",
      category: "animals",
      chip: "الماشية (أبقار، أغنام)",
      qty: "3 رؤوس",
      location: "الجيزة",
      desc: "مواشي بصحة ممتازة وتغذية طبيعية من المزرعة.",
      photo: "https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=600&q=75"
    }
  ];

  const subpagesChips = {
    plants: ["البذور والحبوب", "الفواكه والخضروات", "النباتات الطبية", "مشاتل وأشجار"],
    animals: ["الماشية (أبقار، أغنام)", "الدواجن", "المنتجات الحيوانية", "خدمات بيطرية"],
    inputs: ["الأسمدة والمبيدات", "معدات الري", "الأدوات الزراعية", "تقنيات الزراعة"],
    auctions: ["المزادات الحية النشطة", "المزادات القادمة", "المزادات المنتهية"],
    services: ["النقل والشحن الزراعي", "الاستشارات والمهندسين", "تأجير المعدات", "التخزين والتبريد"],
    community: ["مناقشات المزارعين", "تجارب وقصص نجاح", "أسعار السوق اليوم", "التعاونيات والمبادرات"]
  };

  const categoryNamesAr = {
    all: "كل المنتجات",
    plants: "النباتات 🌱",
    animals: "الحيوانات 🐄",
    inputs: "المدخلات 💧",
    auctions: "المزادات 📣",
    services: "الخدمات 🛠️"
  };

  let activePage = "home";
  let previousPage = "home";
  let activeChipByPage = {};
  let currentBuyingItem = null;
  let userOrders = [];
  let piAuthenticatedUser = null;
  let piHasPaymentsScope = false;

  function mapDbRowToCatalogItem(row) {
    const priceNum = Number(row.price_pi || 0);
    return {
      id: row.id,
      name: row.name,
      sellerUsername: cleanUsername(row.seller_username) || DEFAULT_SELLER_USERNAME,
      priceNum,
      priceText: `${priceNum} π`,
      category: row.category_key || "plants",
      chip: row.chip || "البذور والحبوب",
      qty: row.qty_label || `${row.weight_value || 1} ${row.unit || "kg"}`,
      location: row.location || "حدائق أكتوبر",
      desc: row.description || `منتج ${row.name}`,
      photo: row.image_url || ""
    };
  }

  function mapDbRowToMerchantProduct(row) {
    return {
      id: row.id,
      code: row.code || "",
      name: row.name,
      category: row.category_ar || "نباتات",
      categoryKey: row.category_key || "plants",
      chip: row.chip || "البذور والحبوب",
      unit: row.unit || "kg",
      weightValue: Number(row.weight_value || 1),
      pricePi: Number(row.price_pi || 0),
      stock: Number(row.stock ?? 0),
      unlimited: Boolean(row.unlimited),
      active: row.active !== false,
      salesPi: Number(row.sales_pi || 0),
      sharePct: Number(row.share_pct || 0),
      image: row.image_url || ""
    };
  }

  async function syncProductsFromSupabase() {
    try {
      const res = await fetch("/api/products?includeInactive=1");
      if (!res.ok) return;
      const data = await res.json();
      if (!data.success || !Array.isArray(data.products)) return;

      const dbAll = data.products.map(mapDbRowToMerchantProduct);
      const dbActiveCatalog = data.products
        .filter(r => r.active !== false && (r.unlimited || Number(r.stock ?? 0) > 0))
        .map(mapDbRowToCatalogItem);

      const seedItems = catalogItems.filter(it => String(it.id).startsWith("seed-"));
      catalogItems = [...dbActiveCatalog, ...seedItems];

      if (dbAll.length) {
        mState.products = dbAll;
        try { localStorage.setItem(M_STORAGE_KEY, JSON.stringify(mState)); } catch (_) {}
      }

      if (activePage === "home") applyFilters();
      else if (activePage === "merchant" && mCurrentRoute === "products") mRender();
      else if (subpagesChips[activePage]) initSubpage(activePage);
    } catch (_) {}
  }

  function renderAllOrderQrCanvases() {
    document.querySelectorAll("[data-qr-container]").forEach(container => {
      const value = container.getAttribute("data-qr-value") || "";
      if (!value) return;
      container.innerHTML = "";
      if (typeof window.QRCode === "function") {
        try {
          new window.QRCode(container, {
            text: value,
            width: 136,
            height: 136,
            colorDark: "#111827",
            colorLight: "#ffffff",
            correctLevel: window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : 1
          });
          return;
        } catch (_) {}
      }
      container.innerHTML = `<div class="ltr-inline" style="font-size:11px;font-weight:800;color:#111827;padding:12px;">${escapeHtml(value)}</div>`;
    });
  }

  function copyDeliveryCode(code) {
    if (!code) return;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    alert(`تم نسخ رمز التسليم: ${code}`);
  }

  function cleanUsername(val) {
    if (!val || typeof val !== "string") return "";
    const trimmed = val.trim();
    const lowered = trimmed.toLowerCase();
    if (!trimmed || lowered === "unknown_buyer" || lowered === "unknown_seller" || lowered === "unknown") {
      return "";
    }
    return trimmed;
  }

  function syncOrdersCounter() {
    const topCount = document.getElementById("ordersCount");
    const bottomBadge = document.getElementById("bottomOrdersBadge");
    if (topCount) topCount.textContent = userOrders.length;
    if (bottomBadge) bottomBadge.textContent = userOrders.length;
  }

  let alertsHistory = [
    {
      id: "AL-101",
      title: "مرحباً بك في Nabta Afro",
      body: "تم تفعيل التنبيهات الفورية لطلبات Testnet وتحديثات المتجر.",
      target: "home",
      forMerchant: false,
      read: false,
      time: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
    }
  ];
  let liveAlertTimer = null;

  function dismissLiveAlert() {
    const toast = document.getElementById("liveAlertToast");
    if (toast) toast.classList.remove("show");
    if (liveAlertTimer) {
      clearTimeout(liveAlertTimer);
      liveAlertTimer = null;
    }
  }

  function updateAlertsBadges() {
    const unreadAll = alertsHistory.filter(a => !a.read).length;
    const headerBadge = document.getElementById("headerAlertsBadge");
    const barBadge = document.getElementById("barAlertsBadge");
    const summaryEl = document.getElementById("alertsUnreadSummary");
    [headerBadge, barBadge].forEach(el => {
      if (!el) return;
      el.textContent = unreadAll;
      el.style.display = unreadAll > 0 ? "inline-block" : "none";
    });
    if (summaryEl) summaryEl.textContent = `غير مقروء: ${unreadAll}`;
    if (document.getElementById("alertsHistoryModal")?.classList.contains("open")) renderAlertsHistoryList();
  }

  function renderAlertsHistoryList() {
    const listEl = document.getElementById("alertsHistoryList");
    if (!listEl) return;
    if (!alertsHistory.length) {
      listEl.innerHTML = `<div style="text-align:center;padding:20px;color:var(--text-muted);font-size:12.5px;">لا توجد تنبيهات في السجل حالياً.</div>`;
      return;
    }
    listEl.innerHTML = alertsHistory.map(item => `
      <div class="alert-history-item ${item.read ? "" : "unread"}" onclick="handleAlertItemClick('${item.id}')">
        <div class="alert-item-top">
          <span>${item.read ? "✓ مقروء" : "● جديد"}</span>
          <span class="ltr-inline">${escapeHtml(item.time)}</span>
        </div>
        <div class="alert-item-title">${escapeHtml(item.title)}</div>
        <div class="alert-item-body">${escapeHtml(item.body)}</div>
      </div>
    `).join("");
  }

  function handleAlertItemClick(alertId) {
    const found = alertsHistory.find(a => a.id === alertId);
    if (!found) return;
    found.read = true;
    updateAlertsBadges();
    closeModalById("alertsHistoryModal");
    if (found.target === "my-orders" || found.target === "orders") navigateTo("my-orders");
    else if (found.target === "merchant") navigateTo("merchant");
  }

  function openAlertsHistoryModal() {
    renderAlertsHistoryList();
    updateAlertsBadges();
    document.getElementById("alertsHistoryModal").classList.add("open");
  }

  function markAllAlertsAsRead() {
    alertsHistory.forEach(a => { a.read = true; });
    updateAlertsBadges();
    renderAlertsHistoryList();
  }

  function clearReadAlerts() {
    alertsHistory = alertsHistory.filter(a => !a.read);
    updateAlertsBadges();
    renderAlertsHistoryList();
  }

  (function initPiSDK() {
    if (window.Pi && typeof window.Pi.init === "function") {
      try { window.Pi.init({ version: "2.0", sandbox: true }); } catch (_) {}
    }
  })();

  function handleIncompletePayment(payment) {
    console.warn("Incomplete Pi Testnet payment found:", payment);
  }

  async function ensurePiPaymentsAuth() {
    if (!window.Pi || typeof window.Pi.authenticate !== "function") {
      throw new Error("يرجى فتح التطبيق داخل Pi Browser لإتمام الدفع على Testnet.");
    }
    if (piAuthenticatedUser && piHasPaymentsScope) return true;
    const auth = await window.Pi.authenticate(["username", "payments"], handleIncompletePayment);
    piAuthenticatedUser = cleanUsername(auth?.user?.username) || "PiTestnetUser";
    piHasPaymentsScope = Array.isArray(auth?.user?.scopes) ? auth.user.scopes.includes("payments") : true;
    if (!piHasPaymentsScope) throw new Error("لم يتم منح صلاحية المدفوعات (payments) في Pi Browser.");
    return true;
  }

  async function connectPiTestnet() {
    const statusEl = document.getElementById("piWalletStatus");
    const btnEl = document.getElementById("piConnectBtn");
    try {
      await ensurePiPaymentsAuth();
      statusEl.innerHTML = `✅ Testnet متصل: <span class="ltr-inline">@${escapeHtml(piAuthenticatedUser)}</span>`;
      btnEl.textContent = "متصل";
      btnEl.classList.add("connected");
      if (activePage === "merchant") loadMerchantEscrowOrders();
    } catch (err) {
      statusEl.textContent = "⚠️ شبكة التست (Testnet): افتح داخل Pi Browser";
      btnEl.textContent = "إعادة الربط";
      btnEl.classList.remove("connected");
      if (err?.message) alert(err.message);
    }
  }

  function getCategoryIcon(cat) {
    return { plants: "🌱", animals: "🐄", inputs: "💧", services: "🛠️", auctions: "📣", community: "🤝" }[cat] || "🌱";
  }

  function renderCardMedia(item) {
    if (item.photo) return `<img src="${item.photo}" alt="${escapeAttr(item.name)}" onerror="this.outerHTML='<span>${item.icon || getCategoryIcon(item.category)}</span>'">`;
    return `<span>${item.icon || getCategoryIcon(item.category)}</span>`;
  }

  function buildProductCardHTML(item) {
    const encoded = encodeURIComponent(JSON.stringify(item));
    const canBuy = !item.isCommunity;
    const buyLabel = item.isAuction ? "زايد بـ π" : "شراء بـ π";
    return `
      <div class="product-card">
        <div class="product-img">${renderCardMedia(item)}</div>
        <div class="product-info">
          <div class="product-name">${escapeHtml(item.name)}</div>
          ${item.location ? `<div class="product-meta-line">📍 ${escapeHtml(item.location)}${item.qty ? ` | ${escapeHtml(item.qty)}` : ''}</div>` : ''}
          <div class="${item.isCommunity ? 'community-meta' : 'product-price'}">${escapeHtml(item.priceText)}</div>
          <div class="card-actions">
            ${canBuy ? `<button class="btn-buy" onclick="openBuyModal('${encoded}')">🛒 ${buyLabel}</button>` : ''}
            <button class="btn-details" onclick="openProductDetailsPage('${encoded}')">
              ${item.isCommunity ? 'اقرأ الموضوع' : 'عرض التفاصيل'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function filterHomeByCategory(catKey) {
    const selectEl = document.getElementById("filterCategory");
    selectEl.value = selectEl.value === catKey ? "all" : catKey;
    syncCategoryHighlight();
    applyFilters();
  }

  function syncCategoryHighlight() {
    const selectedCat = document.getElementById("filterCategory").value;
    document.querySelectorAll(".category-item").forEach(el => el.classList.remove("selected"));
    if (selectedCat !== "all") {
      const activeEl = document.getElementById(`cat-btn-${selectedCat}`);
      if (activeEl) activeEl.classList.add("selected");
    }
  }

  function openSelectedSubpage() {
    const selectedCat = document.getElementById("filterCategory").value;
    if (selectedCat !== "all" && subpagesChips[selectedCat]) navigateTo(selectedCat);
    else navigateTo("plants");
  }

  function toggleFilterPanel() {
    document.getElementById("filterPanel").classList.toggle("open");
  }

  function resetFilters() {
    document.getElementById("searchInput").value = "";
    document.getElementById("filterCategory").value = "all";
    document.getElementById("filterMaxPrice").value = "";
    document.getElementById("filterLocation").value = "";
    syncCategoryHighlight();
    applyFilters();
  }

  function applyFilters() {
    const q = document.getElementById("searchInput").value.trim().toLowerCase();
    const cat = document.getElementById("filterCategory").value;
    const maxPriceVal = parseFloat(document.getElementById("filterMaxPrice").value);
    const loc = document.getElementById("filterLocation").value.trim().toLowerCase();
    const titleEl = document.getElementById("homeProductsTitle");
    const linkEl = document.getElementById("homeSubpageLink");

    if (cat !== "all") {
      titleEl.textContent = `منتجات ${categoryNamesAr[cat] || ""}`;
      linkEl.textContent = "فتح القسم الفرعي ←";
      linkEl.onclick = openSelectedSubpage;
    } else {
      titleEl.textContent = "منتجات السوق";
      linkEl.textContent = "الأقسام الفرعية";
      linkEl.onclick = openSelectedSubpage;
    }

    const filtered = catalogItems.filter(item => {
      if (item.isCommunity) return false;
      const matchSearch = !q || item.name.toLowerCase().includes(q) || (item.location && item.location.toLowerCase().includes(q));
      const matchCat = cat === "all" || item.category === cat;
      const matchPrice = isNaN(maxPriceVal) || (typeof item.priceNum === "number" && item.priceNum <= maxPriceVal);
      const matchLoc = !loc || (item.location && item.location.toLowerCase().includes(loc));
      return matchSearch && matchCat && matchPrice && matchLoc;
    });

    const grid = document.getElementById("homeProductsGrid");
    if (!filtered.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:20px;font-size:13px;color:var(--text-muted);">لا توجد منتجات مطابقة.</div>`;
      return;
    }
    grid.innerHTML = filtered.map(item => buildProductCardHTML(item)).join("");
  }

  function initSubpage(pageKey) {
    const chips = subpagesChips[pageKey] || [];
    const selectedChip = activeChipByPage[pageKey] || chips[0];
    activeChipByPage[pageKey] = selectedChip;
    const chipsContainer = document.getElementById(`chips-${pageKey}`);
    chipsContainer.innerHTML = chips.map(chip => `
      <button class="chip ${chip === selectedChip ? 'active' : ''}" onclick="selectChip('${pageKey}', '${chip}', this)">${chip}</button>
    `).join("");
    renderSubpageItems(pageKey, selectedChip);
  }

  function selectChip(pageKey, chipName, btnElement) {
    activeChipByPage[pageKey] = chipName;
    document.querySelectorAll(`#chips-${pageKey} .chip`).forEach(c => c.classList.remove("active"));
    btnElement.classList.add("active");
    renderSubpageItems(pageKey, chipName);
  }

  function renderSubpageItems(pageKey, chipName) {
    const grid = document.getElementById(`grid-${pageKey}`);
    const items = catalogItems.filter(item => item.category === pageKey && item.chip === chipName);
    if (!items.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:24px;color:var(--text-muted);font-size:13px;">لا توجد عناصر في هذا القسم حالياً.</div>`;
      return;
    }
    grid.innerHTML = items.map(item => buildProductCardHTML(item)).join("");
  }

  function openProductDetailsPage(encodedItem) {
    const item = JSON.parse(decodeURIComponent(encodedItem));
    const sellerLabel = cleanUsername(item.sellerUsername) || DEFAULT_SELLER_USERNAME;
    document.getElementById("detailsPageTitle").textContent = item.name;
    const galleryHTML = item.photo
      ? `<img src="${item.photo}" alt="${escapeAttr(item.name)}" class="details-hero-img" onerror="this.outerHTML='<div class=\\'details-icon-box\\'>${getCategoryIcon(item.category)}</div>';">`
      : `<div class="details-icon-box">${item.icon || getCategoryIcon(item.category)}</div>`;

    document.getElementById("productDetailsBody").innerHTML = `
      ${galleryHTML}
      <div class="details-meta-row"><strong>السعر:</strong> <span class="ltr-inline" style="color:var(--secondary);font-weight:800;">${escapeHtml(item.priceText)}</span></div>
      <div class="details-meta-row"><strong>البائع:</strong> <span class="ltr-inline"><strong>@${escapeHtml(sellerLabel)}</strong></span></div>
      ${item.qty ? `<div class="details-meta-row"><strong>المتوفر:</strong> ${escapeHtml(item.qty)}</div>` : ""}
      ${item.location ? `<div class="details-meta-row"><strong>الموقع الجغرافي:</strong> ${escapeHtml(item.location)}</div>` : ""}
      <div class="details-desc-box">${escapeHtml(item.desc || "تفاصيل متوفرة لدى البائع.")}</div>
      <button type="button" class="btn-buy" style="width:100%;padding:11px;margin-top:14px;font-size:13.5px;" onclick="openBuyModal('${encodeURIComponent(JSON.stringify(item))}');">🛒 شراء بـ π (${escapeHtml(item.priceText)})</button>
    `;
    navigateTo("product-details");
  }

  function openBuyModal(encodedItem) {
    currentBuyingItem = JSON.parse(decodeURIComponent(encodedItem));
    const sellerLabel = cleanUsername(currentBuyingItem.sellerUsername) || DEFAULT_SELLER_USERNAME;
    const buyerPreview = piAuthenticatedUser || "سيُحدد من محفظة Pi";
    document.getElementById("buyQty").value = 1;
    document.getElementById("buySummary").innerHTML = `
      <div><strong>المنتج:</strong> ${escapeHtml(currentBuyingItem.name)}</div>
      <div><strong>البائع:</strong> <span class="ltr-inline"><strong>@${escapeHtml(sellerLabel)}</strong></span></div>
      <div><strong>المشتري:</strong> <span class="ltr-inline"><strong>${escapeHtml(buyerPreview)}</strong></span></div>
      <div><strong>سعر الوحدة:</strong> <span class="ltr-inline">${escapeHtml(currentBuyingItem.priceText)}</span></div>
    `;
    updateBuyTotal();
    document.getElementById("buyModal").classList.add("open");
  }

  function updateBuyTotal() {
    if (!currentBuyingItem) return;
    const qty = Math.max(1, parseInt(document.getElementById("buyQty").value || "1", 10));
    const unitPrice = parseFloat(currentBuyingItem.priceNum || 0);
    const total = (qty * unitPrice).toFixed(4).replace(/\.?0+$/, "");
    document.getElementById("buyTotalPrice").innerHTML = `<span class="ltr-inline">${total} π</span>`;
  }

  async function confirmPurchaseWithPi(event) {
    event.preventDefault();
    if (!currentBuyingItem) return;
    const qty = Math.max(1, parseInt(document.getElementById("buyQty").value || "1", 10));
    const address = document.getElementById("buyAddress").value.trim();
    const unitPrice = parseFloat(currentBuyingItem.priceNum || 0);
    const totalNum = parseFloat((qty * unitPrice).toFixed(4));
    const totalLabel = `${totalNum} π`;
    const sellerUsername = cleanUsername(currentBuyingItem.sellerUsername) || DEFAULT_SELLER_USERNAME;
    const orderId = "ORD-" + String(Date.now()).slice(-5);
    const deliveryCode = `${orderId}-${Math.random().toString(36).slice(2, 8)}`;

    const payBtn = document.getElementById("piPaySubmitBtn");
    payBtn.disabled = true;
    payBtn.textContent = "جاري التحقق من المصادقة على Testnet...";

    let txHashOrId = "";
    try {
      await ensurePiPaymentsAuth();
      const buyerUsername = cleanUsername(piAuthenticatedUser) || "PiTestnetUser";
      payBtn.textContent = "بانتظار تأكيد المحفظة...";

      await new Promise((resolve, reject) => {
        window.Pi.createPayment(
          {
            amount: totalNum,
            memo: `Nabta Testnet order: ${currentBuyingItem.name} (x${qty})`,
            metadata: {
              productId: currentBuyingItem.id,
              productName: currentBuyingItem.name,
              order_id: orderId,
              qr_code: deliveryCode,
              buyer_username: buyerUsername,
              seller_username: sellerUsername,
              qty,
              address,
              network: "testnet"
            }
          },
          {
            onReadyForServerApproval: async function (paymentId) {
              txHashOrId = paymentId;
              const res = await fetch("/api/pi/approve", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ paymentId, order_id: orderId, qr_code: deliveryCode, buyer_username: buyerUsername, seller_username: sellerUsername })
              });
              if (!res.ok) reject(new Error(`فشل اعتماد الدفع (${res.status})`));
            },
            onReadyForServerCompletion: async function (paymentId, txid) {
              txHashOrId = txid || paymentId;
              const res = await fetch("/api/pi/complete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ paymentId, txid, order_id: orderId, qr_code: deliveryCode, buyer_username: buyerUsername, seller_username: sellerUsername })
              });
              if (!res.ok) reject(new Error(`فشل إتمام الدفع (${res.status})`));
              else resolve();
            },
            onCancel: () => reject(new Error("CANCELLED")),
            onError: err => reject(err || new Error("حدث خطأ أثناء الدفع على Testnet."))
          }
        );
      });
    } catch (err) {
      if (err?.message !== "CANCELLED") alert(err?.message || "تعذر إتمام الدفع على Pi Testnet.");
      payBtn.disabled = false;
      payBtn.textContent = "π دفع تجريبي عبر Pi Testnet";
      return;
    }

    const recordedBuyer = cleanUsername(piAuthenticatedUser) || "PiTestnetUser";
    userOrders.unshift({
      id: orderId,
      txId: txHashOrId || "TESTNET-TX",
      deliveryCode,
      productName: currentBuyingItem.name,
      buyerUsername: recordedBuyer,
      sellerUsername,
      qty,
      address,
      status: "قيد التجهيز والشحن",
      totalText: totalLabel,
      time: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" })
    });

    syncOrdersCounter();
    document.getElementById("buyForm").reset();
    payBtn.disabled = false;
    payBtn.textContent = "π دفع تجريبي عبر Pi Testnet";
    closeModalById("buyModal");
    if (activePage === "my-orders") renderMyOrdersPage();
    alert(`تم إتمام الدفع وتسجيل الطلب (${totalLabel}) بنجاح على Testnet!`);
  }

  function renderMyOrdersPage() {
    const body = document.getElementById("myOrdersPageBody");
    if (!body) return;
    if (!userOrders.length) {
      body.innerHTML = `<div class="details-card" style="margin:0;text-align:center;padding:24px;color:var(--text-muted);">لا توجد طلبات شراء مسجلة لك حتى الآن.</div>`;
      return;
    }

    body.innerHTML = userOrders.map(o => {
      const code = o.deliveryCode || `${o.id}-${String(o.txId || "").slice(-6)}`;
      return `
        <div class="buyer-order-card">
          <div class="buyer-order-top">
            <span class="buyer-order-title">${escapeHtml(o.productName)}</span>
            <span class="buyer-order-total ltr-inline">${escapeHtml(o.totalText)}</span>
          </div>
          <div class="buyer-order-meta">
            <div>المشتري: <span class="ltr-inline"><strong>@${escapeHtml(o.buyerUsername)}</strong></span> | البائع: <span class="ltr-inline"><strong>@${escapeHtml(o.sellerUsername)}</strong></span></div>
            <div>الكمية: <span class="ltr-inline">${escapeHtml(String(o.qty))}</span> | العنوان: ${escapeHtml(o.address)}</div>
            <div style="color:#d35400;font-weight:700;margin-top:2px;">الحالة: ${escapeHtml(o.status || "قيد التجهيز")}</div>
            <div style="font-size:10.5px;color:var(--secondary);margin-top:2px;">رقم الطلب: <span class="ltr-inline">${escapeHtml(o.id)}</span> | مرجع Testnet: <span class="ltr-inline">${escapeHtml(o.txId)}</span></div>
          </div>
          <div class="buyer-qr-box">
            <div style="font-weight:800;color:var(--primary-dark);">رمز QR لتأكيد استلام الطلب</div>
            <div class="qr-canvas-box" data-qr-container data-qr-value="${escapeAttr(code)}"></div>
            <div class="qr-code-pill">
              <span class="ltr-inline">${escapeHtml(code)}</span>
              <button type="button" class="qr-copy-btn" onclick="copyDeliveryCode('${escapeAttr(code)}')">نسخ</button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    renderAllOrderQrCanvases();
  }

  function closeModalById(modalId, event) {
    if (!event || event.target.id === modalId) {
      if (modalId === "qrModal") stopQrCameraScanner();
      document.getElementById(modalId).classList.remove("open");
    }
  }

  let merchantEscrowOrders = [];
  let selectedQrOrder = null;
  let qrCameraStream = null;
  let qrScanInterval = null;
  let activeScanTargetInputId = "merchantQrCodeInput";

  function stopQrCameraScanner() {
    if (qrScanInterval) { clearInterval(qrScanInterval); qrScanInterval = null; }
    if (qrCameraStream) { qrCameraStream.getTracks().forEach(t => t.stop()); qrCameraStream = null; }
    ["merchantQrScannerBox", "modalQrScannerBox"].forEach(id => document.getElementById(id)?.classList.remove("active"));
  }

  async function toggleQrCameraScanner(mode = "merchant") {
    const isModal = mode === "modal";
    const boxId = isModal ? "modalQrScannerBox" : "merchantQrScannerBox";
    const videoId = isModal ? "modalQrVideo" : "merchantQrVideo";
    const statusId = isModal ? "modalQrScanStatus" : "merchantQrScanStatus";
    activeScanTargetInputId = isModal ? "qrCodeInput" : "merchantQrCodeInput";

    const boxEl = document.getElementById(boxId);
    const videoEl = document.getElementById(videoId);
    const statusEl = document.getElementById(statusId);

    if (boxEl?.classList.contains("active")) {
      stopQrCameraScanner();
      return;
    }

    stopQrCameraScanner();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("المتصفح لا يدعم الوصول المباشر للكاميرا، يمكنك نسخ الكود ولصقه في الحقل.");
      return;
    }

    try {
      qrCameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } } });
      if (videoEl) { videoEl.srcObject = qrCameraStream; await videoEl.play(); }
      if (boxEl) boxEl.classList.add("active");
      if (statusEl) statusEl.textContent = "جاري المسح... وجّه الكاميرا نحو رمز QR";

      if ("BarcodeDetector" in window) {
        const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        qrScanInterval = setInterval(async () => {
          if (!videoEl || videoEl.readyState < 2) return;
          try {
            const barcodes = await detector.detect(videoEl);
            if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
              const scannedValue = String(barcodes[0].rawValue).trim();
              const inputEl = document.getElementById(activeScanTargetInputId);
              if (inputEl) inputEl.value = scannedValue;
              if (statusEl) statusEl.textContent = `تم قراءة الرمز: ${scannedValue}`;
              stopQrCameraScanner();
              alert(`تم قراءة رمز QR بنجاح: ${scannedValue}`);
            }
          } catch (_) {}
        }, 400);
      }
    } catch (_) {
      alert("تعذر تشغيل الكاميرا. تأكد من منح الإذن أو أدخل رمز QR يدوياً في الحقل.");
    }
  }

  function renderMerchantEscrowOrders(orders) {
    const container = document.getElementById("mEscrowLiveOrdersList");
    if (!container) return;
    merchantEscrowOrders = Array.isArray(orders) ? orders : [];
    container.innerHTML = "";
  }

  async function loadMerchantEscrowOrders() {
    try {
      const sellerParam = piAuthenticatedUser ? `&seller=${encodeURIComponent(piAuthenticatedUser)}` : "";
      const res = await fetch(`/api/escrow/orders?limit=25${sellerParam}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        merchantEscrowOrders = Array.isArray(data.orders) ? data.orders : [];
        renderMerchantEscrowOrders(merchantEscrowOrders);
      }
    } catch (_) {}
  }

  function closeQrModal() {
    stopQrCameraScanner();
    document.getElementById("qrModal").classList.remove("open");
  }

  async function confirmEscrowQrDelivery(inputId = "qrCodeInput") {
    const inputEl = document.getElementById(inputId);
    const code = (inputEl ? inputEl.value : "").trim();
    const matchedOrder = selectedQrOrder || merchantEscrowOrders.find(o => String(o.qr_code || "").trim() === code) || null;

    if (!code && !matchedOrder) {
      alert("يرجى إدخال رمز QR أو مسح الرمز أولاً.");
      return;
    }

    try {
      const payload = {
        qr_code: code || (matchedOrder?.qr_code || ""),
        orderId: matchedOrder?.id || "",
        paymentId: matchedOrder?.payment_id || "",
        confirmDelivery: true,
        actorUsername: cleanUsername(piAuthenticatedUser) || DEFAULT_SELLER_USERNAME
      };
      const res = await fetch("/api/escrow/release", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        alert(data.error || `تعذر تأكيد رمز QR وتحرير الضمان (${res.status}).`);
        return;
      }
      if (inputEl) inputEl.value = "";
      const directInput = document.getElementById("merchantQrCodeInput");
      if (directInput && directInput !== inputEl) directInput.value = "";
      selectedQrOrder = null;
      closeQrModal();
      await loadMerchantEscrowOrders();
      alert("تم تأكيد التسليم وتحديث الطلب والأرصدة من قاعدة البيانات!");
    } catch (err) {
      alert(err?.message || "حدث خطأ أثناء تحرير الضمان.");
    }
  }

  const M_STORAGE_KEY = 'nabta_afro_merchant_v1';

  const M_DEFAULT_STATE = {
    merchant: {
      name: 'مزرعة النخيل والخيرات',
      owner: 'عامر علي',
      phone: '+20 100 000 0000',
      city: 'حدائق أكتوبر',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&q=80'
    },
    stats: {
      totalSalesPi: 4820.5,
      monthChangePct: 18.4,
      newOrdersWeek: { pending: 6, shipped: 11 },
      availablePi: 1245.0,
      minWithdrawPi: 50,
      dailySales30: [110, 125, 95, 140, 165, 150, 180, 130, 155, 190, 175, 210, 160, 185, 220, 195, 240, 215, 205, 250, 230, 260, 225, 275, 245, 290, 265, 310, 285, 330],
      monthlyRevenue: [
        { month: 'يوليو', gross: 2900, net: 2755, prev: 2400 },
        { month: 'أغسطس', gross: 3350, net: 3182.5, prev: 2755 },
        { month: 'سبتمبر', gross: 3800, net: 3610, prev: 3182.5 },
        { month: 'أكتوبر', gross: 4070, net: 3866.5, prev: 3610 },
        { month: 'نوفمبر', gross: 4820.5, net: 4579.48, prev: 3866.5 }
      ]
    },
    products: [],
    notifications: [
      { id: 1, text: 'طلب جديد بانتظار التأكيد', time: 'منذ 15 دقيقة', unread: true },
      { id: 2, text: 'تنبيه انخفاض المخزون', time: 'منذ ساعة', unread: true }
    ],
    activities: ['تسجيل الدخول إلى لوحة تحكم التاجر']
  };

  function mLoadState() {
    try {
      const raw = localStorage.getItem(M_STORAGE_KEY);
      return raw ? { ...M_DEFAULT_STATE, ...JSON.parse(raw) } : structuredClone(M_DEFAULT_STATE);
    } catch {
      return structuredClone(M_DEFAULT_STATE);
    }
  }

  function mSaveState() {
    try {
      localStorage.setItem(M_STORAGE_KEY, JSON.stringify(mState));
    } catch (_) {}
    mUpdateHeader();
  }

  let mState = mLoadState();
  let mCurrentRoute = 'dashboard';
  let mWizard = { name: '', category: 'نباتات', unit: 'kg', weightValue: 1, pricePi: '', stock: 10, image: '' };
  let mPendingEditImage = '';

  function compressImageFileToDataUrl(file, maxWidth = 600, quality = 0.72) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("يرجى اختيار ملف صورة صالح."));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.onerror = () => reject(new Error("تعذر قراءة الصورة المختارة."));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error("تعذر فتح ملف الصورة."));
      reader.readAsDataURL(file);
    });
  }

  async function handleWizardImageUpload(inputEl) {
    const file = inputEl?.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      mWizard.image = dataUrl;
      mRender();
    } catch (err) {
      alert(err.message || "تعذر رفع الصورة.");
    }
  }

  async function handleEditImageUpload(inputEl) {
    const file = inputEl?.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      mPendingEditImage = dataUrl;
      const urlInput = document.getElementById("editProdImageUrl");
      if (urlInput) urlInput.value = dataUrl;
      const previewEl = document.getElementById("editProdPreview");
      if (previewEl) {
        previewEl.src = dataUrl;
        previewEl.style.display = "block";
      }
    } catch (err) {
      alert(err.message || "تعذر رفع الصورة.");
    }
  }

  const M_ROUTE_META = {
    'dashboard': { title: 'لوحة تحكم التاجر', path: '/merchant-dashboard', nav: 'dashboard', fab: true },
    'add-product': { title: 'إضافة منتج جديد', path: '/merchant-dashboard/add-product', nav: 'products', fab: false },
    'products': { title: 'إدارة المنتجات', path: '/merchant-dashboard/products', nav: 'products', fab: false },
    'revenues': { title: 'الإيرادات والدفعات', path: '/merchant-dashboard/revenues', nav: 'revenues', fab: false },
    'settings': { title: 'الإعدادات', path: '/merchant-dashboard/settings', nav: 'settings', fab: false }
  };

  function mUpdateHeader() {
    const meta = M_ROUTE_META[mCurrentRoute] || M_ROUTE_META.dashboard;
    const titleEl = document.getElementById('mHeaderPageTitle');
    const storeEl = document.getElementById('mHeaderStoreName');
    const avatarEl = document.getElementById('mHeaderAvatar');
    const pathEl = document.getElementById('mRoutePath');
    if (titleEl) titleEl.textContent = meta.title;
    if (storeEl) storeEl.textContent = mState.merchant.name;
    if (avatarEl) avatarEl.src = mState.merchant.avatar;
    if (pathEl) pathEl.textContent = meta.path;

    const unread = mState.notifications.filter(n => n.unread).length;
    const badge = document.getElementById('mNotifBadge');
    if (badge) {
      badge.textContent = unread;
      badge.style.display = unread > 0 ? 'flex' : 'none';
    }

    const fab = document.getElementById('mFabAddProduct');
    if (fab) fab.classList.toggle('visible', activePage === 'merchant' && !!meta.fab);

    document.querySelectorAll('#page-merchant .m-subnav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mroute === meta.nav);
    });
  }

  function mNavigate(route) {
    stopQrCameraScanner();
    mCurrentRoute = route;
    mUpdateHeader();
    mRender();
  }

  function mToggleMoreMenu(e) {
    e.stopPropagation();
    document.getElementById('mMoreMenu')?.classList.toggle('open');
  }

  function mCloseMoreMenu() {
    document.getElementById('mMoreMenu')?.classList.remove('open');
  }

  document.addEventListener('click', () => mCloseMoreMenu());

  function mRender() {
    const app = document.getElementById('merchantSubApp');
    if (!app) return;
    if (mCurrentRoute === 'dashboard') {
      app.innerHTML = mRenderDashboard();
      mDrawSalesChart();
    } else if (mCurrentRoute === 'add-product') {
      app.innerHTML = mRenderAddProductWizard();
    } else if (mCurrentRoute === 'products') {
      app.innerHTML = mRenderProductsPage();
    } else if (mCurrentRoute === 'revenues') {
      app.innerHTML = mRenderRevenuesPage();
      mDrawRevenueChart();
    } else if (mCurrentRoute === 'settings') {
      app.innerHTML = mRenderSettingsPage();
    }
  }

  function mRenderDashboard() {
    const lowStockProducts = mState.products.filter(p => !p.unlimited && Number(p.stock) < 5);
    const activeProductsCount = mState.products.filter(p => p.active !== false && (p.unlimited || Number(p.stock) > 0)).length;

    return `
      <section class="m-section-block">
        <div class="m-grid-2">
          <div class="m-card">
            <div class="m-kpi-label">إجمالي المبيعات (π)</div>
            <div class="m-kpi-value ltr-inline">${mState.stats.totalSalesPi.toLocaleString('en-US')} π</div>
            <div class="m-kpi-sub"><span class="m-pos ltr-inline">▲ +${mState.stats.monthChangePct}%</span><span>هذا الشهر</span></div>
          </div>

          <div class="m-card" onclick="navigateTo('my-orders')" style="cursor:pointer;">
            <div class="m-kpi-label">الطلبات الجديدة هذا الأسبوع</div>
            <div class="m-kpi-value ltr-inline">${mState.stats.newOrdersWeek.pending + mState.stats.newOrdersWeek.shipped}</div>
            <div class="m-kpi-sub">
              <span class="m-warn">انتظار: <strong class="ltr-inline">${mState.stats.newOrdersWeek.pending}</strong></span>
              <span class="m-info-tag">مشحون: <strong class="ltr-inline">${mState.stats.newOrdersWeek.shipped}</strong></span>
            </div>
          </div>

          <div class="m-card" onclick="mNavigate('products')" style="cursor:pointer;">
            <div class="m-kpi-label">المنتجات النشطة</div>
            <div class="m-kpi-value ltr-inline">${activeProductsCount}</div>
            <div class="m-kpi-sub"><span class="m-warn">⚠️ منخفض المخزون (أقل من 5): <strong class="ltr-inline">${lowStockProducts.length}</strong></span></div>
          </div>

          <div class="m-card">
            <div class="m-kpi-label">رصيد π المتاح للسحب</div>
            <div class="m-kpi-value ltr-inline">${mState.stats.availablePi.toLocaleString('en-US')} π</div>
            <button type="button" class="m-btn m-btn-green m-btn-sm m-btn-full" onclick="mNavigate('revenues')">سحب الأرباح</button>
          </div>
        </div>
      </section>

      <section class="m-section-block">
        <div class="m-section-header">
          <h2 class="m-section-title">تأكيد التسليم وتحرير الضمان (QR / كود)</h2>
        </div>

        <div class="m-qr-verify-card">
          <label class="m-form-label" for="merchantQrCodeInput">أدخل كود التسليم أو امسح رمز QR الخاص بالمشتري</label>
          <div class="m-qr-input-row">
            <input type="text" id="merchantQrCodeInput" class="m-form-control ltr-inline" placeholder="مثال: ORD-04912-714da5" />
            <button type="button" class="m-btn m-btn-primary m-btn-sm" onclick="toggleQrCameraScanner('merchant')">📷 مسح QR</button>
          </div>

          <div id="merchantQrScannerBox" class="m-qr-scanner-box">
            <video id="merchantQrVideo" playsinline muted></video>
            <div style="padding:6px 10px;display:flex;justify-content:space-between;align-items:center;background:#1f2937;color:#fff;font-size:11px;">
              <span id="merchantQrScanStatus">وجّه الكاميرا نحو رمز QR...</span>
              <button type="button" class="m-btn m-btn-outline m-btn-sm" onclick="stopQrCameraScanner()">إيقاف</button>
            </div>
          </div>

          <button type="button" class="m-btn m-btn-green m-btn-full" onclick="confirmEscrowQrDelivery('merchantQrCodeInput')">
            ✓ تأكيد التسليم وتحرير الضمان
          </button>
        </div>
      </section>

      <section class="m-section-block">
        <div class="m-section-header">
          <h2 class="m-section-title">مخطط المبيعات (آخر 30 يومًا)</h2>
          <span style="font-size:10.5px;color:var(--text-muted);">قيمة المبيعات اليومية بـ π</span>
        </div>
        <div class="m-chart-box">
          <canvas id="mSales30Chart" width="420" height="175"></canvas>
        </div>
      </section>

      <section class="m-section-block">
        <div class="m-section-header">
          <h2 class="m-section-title">أفضل المنتجات مبيعًا</h2>
          <button type="button" class="m-link-btn" onclick="mNavigate('products')">عرض الكل</button>
        </div>
        <div class="m-h-scroll">
          ${mState.products.slice(0, 5).map(p => `
            <div class="m-top-prod-card">
              <img class="m-top-prod-img" src="${p.image}" alt="" onerror="this.style.display='none';" />
              <div style="font-size:12.5px;font-weight:800;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.name)}</div>
              <div class="ltr-inline" style="font-size:11.5px;font-weight:700;color:var(--primary);">${p.salesPi} π</div>
              <div style="font-size:10.5px;color:var(--secondary-dark);font-weight:700;">مساهمة <span class="ltr-inline">${p.sharePct}%</span></div>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function mDrawSalesChart() {
    const canvas = document.getElementById('mSales30Chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const data = mState.stats.dailySales30;
    const w = canvas.width;
    const h = canvas.height;
    const pad = { top: 14, right: 10, bottom: 22, left: 34 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;
    ctx.clearRect(0, 0, w, h);
    const maxVal = Math.max(...data) * 1.15;
    const points = data.map((v, idx) => ({
      x: pad.left + (idx / (data.length - 1)) * plotW,
      y: pad.top + plotH - (v / maxVal) * plotH
    }));
    ctx.beginPath();
    ctx.moveTo(points[0].x, pad.top + plotH);
    points.forEach(pt => ctx.lineTo(pt.x, pt.y));
    ctx.lineTo(points[points.length - 1].x, pad.top + plotH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(39, 174, 96, 0.16)';
    ctx.fill();
    ctx.beginPath();
    points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.strokeStyle = '#8E44AD';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  function mRenderAddProductWizard() {
    return `
      <div class="m-section-header">
        <h2 class="m-section-title">إضافة منتج جديد</h2>
        <button type="button" class="m-link-btn" onclick="mNavigate('products')">← قائمة المنتجات</button>
      </div>
      <div class="m-card">
        <div class="m-form-group">
          <label class="m-form-label">اسم المنتج *</label>
          <input class="m-form-control" type="text" value="${escapeAttr(mWizard.name)}" oninput="mWizard.name = this.value" placeholder="مثال: تمر مجدول درجة أولى" />
        </div>
        <div class="m-grid-2">
          <div class="m-form-group">
            <label class="m-form-label">القسم</label>
            <select class="m-form-control" onchange="mWizard.category = this.value">
              <option value="نباتات" ${mWizard.category === 'نباتات' ? 'selected' : ''}>🌱 نباتات</option>
              <option value="حيوانات" ${mWizard.category === 'حيوانات' ? 'selected' : ''}>🐄 حيوانات</option>
              <option value="مدخلات" ${mWizard.category === 'مدخلات' ? 'selected' : ''}>💧 مدخلات</option>
              <option value="مزادات" ${mWizard.category === 'مزادات' ? 'selected' : ''}>📣 مزادات</option>
            </select>
          </div>
          <div class="m-form-group">
            <label class="m-form-label">المخزون</label>
            <input type="number" min="0" class="m-form-control ltr-inline" value="${mWizard.stock}" oninput="mWizard.stock = parseInt(this.value || '0', 10)" />
          </div>
        </div>
        <div class="m-grid-2">
          <div class="m-form-group">
            <label class="m-form-label">السعر بالـ π *</label>
            <input type="number" step="0.01" class="m-form-control ltr-inline" value="${mWizard.pricePi}" oninput="mWizard.pricePi = this.value" placeholder="0.00" />
          </div>
          <div class="m-form-group">
            <label class="m-form-label">الوحدة</label>
            <input type="text" class="m-form-control ltr-inline" value="${escapeAttr(mWizard.unit)}" oninput="mWizard.unit = this.value" />
          </div>
        </div>

        <div class="m-upload-box">
          <label class="m-form-label" for="wizardProdFile">📷 صورة المنتج (من الهاتف أو رابط)</label>
          <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
            ${mWizard.image ? `<img src="${escapeAttr(mWizard.image)}" alt="" class="m-upload-preview" onerror="this.style.display='none';" />` : `<div class="m-prod-img-wrap" style="width:70px;height:70px;">${mGetCategoryEmoji(mWizard.category)}</div>`}
            <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
              <input type="file" id="wizardProdFile" accept="image/*" style="font-size:11px;" onchange="handleWizardImageUpload(this)" />
              ${mWizard.image ? `<button type="button" class="m-btn m-btn-outline m-btn-sm" onclick="mWizard.image=''; mRender();">إزالة الصورة</button>` : ''}
            </div>
          </div>
          <input type="text" class="m-form-control ltr-inline" value="${escapeAttr(mWizard.image.startsWith('data:') ? '' : mWizard.image)}" oninput="mWizard.image = this.value.trim()" placeholder="أو الصق رابط صورة مباشر (https://...)" />
        </div>

        <button type="button" class="m-btn m-btn-green m-btn-full" onclick="mPublishProduct()">نشر المنتج في Supabase</button>
      </div>
    `;
  }

  async function mPublishProduct() {
    if (!mWizard.name.trim() || !mWizard.pricePi || Number(mWizard.pricePi) <= 0) {
      alert("يرجى إدخال اسم المنتج وسعر صحيح.");
      return;
    }

    const imgUrl = (mWizard.image && mWizard.image.trim()) || 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=400&q=80';
    const catMap = { 'نباتات': 'plants', 'حيوانات': 'animals', 'مدخلات': 'inputs', 'مزادات': 'auctions' };
    const marketCat = catMap[mWizard.category] || 'plants';
    const defaultChip = (subpagesChips[marketCat] && subpagesChips[marketCat][0]) || 'البذور والحبوب';
    const sellerUsername = cleanUsername(piAuthenticatedUser) || DEFAULT_SELLER_USERNAME;
    const stockVal = Number.isNaN(Number(mWizard.stock)) ? 10 : Number(mWizard.stock);
    const weightVal = Number(mWizard.weightValue || 1);
    const unitVal = mWizard.unit || 'kg';
    const locVal = mState.merchant.city || "حدائق أكتوبر";

    const payload = {
      code: 'PRD-' + Math.floor(200 + Math.random() * 799),
      name: mWizard.name.trim(),
      seller_username: sellerUsername,
      category_ar: mWizard.category,
      category_key: marketCat,
      chip: defaultChip,
      unit: unitVal,
      weight_value: weightVal,
      qty_label: `${weightVal} ${unitVal}`,
      price_pi: Number(mWizard.pricePi),
      stock: stockVal,
      unlimited: false,
      active: true,
      location: locVal,
      description: `منتج ${mWizard.name.trim()} من ${mState.merchant.name}.`,
      image_url: imgUrl
    };

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        const detail = typeof data.error === "string" ? data.error : JSON.stringify(data.error || {});
        alert(`تعذر حفظ المنتج (${res.status}): ${detail || "تأكد من /api/products وجدول products"}`);
        return;
      }
      await syncProductsFromSupabase();
      mWizard = { name: '', category: 'نباتات', unit: 'kg', weightValue: 1, pricePi: '', stock: 10, image: '' };
      mNavigate('products');
      alert("تم نشر المنتج وحفظ صورته في Supabase وسيظهر لكل المستخدمين!");
    } catch (err) {
      alert(`تعذر الاتصال بـ /api/products: ${err?.message || "خطأ في الشبكة"}`);
    }
  }

  function mGetCategoryEmoji(cat) {
    const map = { 'نباتات': '🌱', 'حيوانات': '🐄', 'مدخلات': '💧', 'مزادات': '📣' };
    return map[cat] || '🌿';
  }

  function mRenderProductsPage() {
    return `
      <div class="m-section-header">
        <h2 class="m-section-title">المنتجات (<span class="ltr-inline">${mState.products.length}</span>)</h2>
        <button type="button" class="m-btn m-btn-primary m-btn-sm" onclick="mNavigate('add-product')">+ منتج جديد</button>
      </div>
      ${mState.products.map((p, idx) => {
        const isPaused = p.active === false;
        const isLow = !p.unlimited && Number(p.stock) < 5;
        const fallbackEmoji = mGetCategoryEmoji(p.category);
        const imgHtml = p.image
          ? `<img src="${escapeAttr(p.image)}" alt="" onerror="this.parentElement.innerHTML='${fallbackEmoji}';" />`
          : `<span>${fallbackEmoji}</span>`;

        return `
          <div class="m-order-item" style="${isPaused ? 'opacity:0.72;' : ''}">
            <div style="display:flex;gap:10px;align-items:center;">
              <div class="m-prod-img-wrap">${imgHtml}</div>
              <div style="flex:1;min-width:0;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <span style="font-weight:800;font-size:13px;">${escapeHtml(p.name)}</span>
                  <span class="m-status-badge ${isPaused ? 'm-st-pending' : 'm-st-completed'}">${isPaused ? 'متوقف' : 'نشط'}</span>
                </div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                  ${escapeHtml(p.category)} • <span class="ltr-inline">${p.weightValue || 1} ${escapeHtml(p.unit || 'kg')}</span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;gap:8px;flex-wrap:wrap;">
                  <strong class="ltr-inline" style="color:var(--primary);font-size:12.5px;">${p.pricePi} π</strong>
                  <span class="${isLow ? 'm-warn' : 'm-info-tag'}" style="font-size:10.5px;">
                    المخزون: <strong class="ltr-inline">${p.unlimited ? 'غير محدود' : (p.stock ?? 0)}</strong>
                  </span>
                </div>
              </div>
            </div>
            <div class="m-prod-actions">
              <button type="button" class="m-btn m-btn-outline m-btn-sm" onclick="mOpenEditProductModal(${idx})">✏️ تعديل</button>
              <button type="button" class="m-btn m-btn-outline m-btn-sm" onclick="mToggleProductActive(${idx})">${isPaused ? '▶️ تفعيل' : '⏸️ إيقاف'}</button>
              <button type="button" class="m-btn m-btn-outline m-btn-sm" style="color:var(--danger);border-color:#f5c6cb;" onclick="mDeleteProduct(${idx})">🗑️ حذف</button>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }

  function mOpenEditProductModal(index) {
    const prod = mState.products[index];
    if (!prod) return;
    mPendingEditImage = prod.image || '';
    mOpenModal(`
      <div class="modal-header">
        <h3 style="font-size:15px;font-weight:800;color:var(--primary);">تعديل: ${escapeHtml(prod.name)}</h3>
        <button class="modal-close" onclick="mCloseModal()">✕</button>
      </div>
      <div class="m-form-group">
        <label class="m-form-label" for="editProdPrice">السعر (π)</label>
        <input type="number" step="0.01" id="editProdPrice" class="m-form-control ltr-inline" value="${escapeAttr(String(prod.pricePi))}" />
      </div>
      <div class="m-form-group">
        <label class="m-form-label" for="editProdStock">الكمية المتوفرة في المخزون</label>
        <input type="number" min="0" id="editProdStock" class="m-form-control ltr-inline" value="${escapeAttr(String(prod.stock ?? 0))}" />
      </div>

      <div class="m-upload-box">
        <label class="m-form-label" for="editProdFile">📷 تغيير صورة المنتج</label>
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
          <img id="editProdPreview" src="${escapeAttr(prod.image || '')}" alt="" class="m-upload-preview" style="${prod.image ? '' : 'display:none;'}" onerror="this.style.display='none';" />
          <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
            <input type="file" id="editProdFile" accept="image/*" style="font-size:11px;" onchange="handleEditImageUpload(this)" />
            <button type="button" class="m-btn m-btn-outline m-btn-sm" onclick="mPendingEditImage=''; document.getElementById('editProdImageUrl').value=''; document.getElementById('editProdPreview').style.display='none';">استخدام الأيقونة الافتراضية</button>
          </div>
        </div>
        <input type="text" id="editProdImageUrl" class="m-form-control ltr-inline" value="${escapeAttr((prod.image || '').startsWith('data:') ? '' : (prod.image || ''))}" oninput="mPendingEditImage = this.value.trim(); const p=document.getElementById('editProdPreview'); if(p){ p.src=this.value.trim(); p.style.display=this.value.trim()?'block':'none'; }" placeholder="أو الصق رابط صورة مباشر (https://...)" />
      </div>

      <div style="display:flex;gap:8px;margin-top:12px;">
        <button type="button" class="m-btn m-btn-green" style="flex:1;" onclick="mSaveEditedProduct(${index})">حفظ التعديلات</button>
        <button type="button" class="m-btn m-btn-outline" onclick="mCloseModal()">إلغاء</button>
      </div>
    `);
  }

  async function mSaveEditedProduct(index) {
    const prod = mState.products[index];
    if (!prod) return;
    const newPrice = parseFloat(document.getElementById('editProdPrice').value);
    const newStock = parseInt(document.getElementById('editProdStock').value, 10);
    const urlInputVal = (document.getElementById('editProdImageUrl')?.value || '').trim();
    const finalImage = urlInputVal || mPendingEditImage || '';

    if (isNaN(newPrice) || newPrice <= 0 || isNaN(newStock) || newStock < 0) {
      alert("يرجى إدخال سعر وكمية صحيحة.");
      return;
    }

    try {
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: prod.id,
          price_pi: newPrice,
          stock: newStock,
          unlimited: false,
          image_url: finalImage
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        alert("تعذر تحديث المنتج في Supabase.");
        return;
      }
      await syncProductsFromSupabase();
      mPendingEditImage = '';
      mCloseModal();
      mRender();
    } catch (_) {
      alert("حدث خطأ أثناء تحديث المنتج.");
    }
  }

  async function mToggleProductActive(index) {
    const prod = mState.products[index];
    if (!prod) return;
    const nextActive = prod.active === false ? true : false;
    try {
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: prod.id, active: nextActive })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        alert("تعذر تحديث حالة المنتج في Supabase.");
        return;
      }
      await syncProductsFromSupabase();
      mRender();
    } catch (_) {
      alert("حدث خطأ أثناء تغيير حالة المنتج.");
    }
  }

  async function mDeleteProduct(index) {
    const prod = mState.products[index];
    if (!prod) return;
    if (!confirm(`هل أنت متأكد من حذف «${prod.name}»؟`)) return;
    try {
      const res = await fetch(`/api/products?id=${encodeURIComponent(prod.id)}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        alert("تعذر حذف المنتج من Supabase.");
        return;
      }
      await syncProductsFromSupabase();
      mRender();
    } catch (_) {
      alert("حدث خطأ أثناء حذف المنتج.");
    }
  }

  function mRenderRevenuesPage() {
    const gross = mState.stats.totalSalesPi;
    const net = +(gross * 0.95).toFixed(2);
    return `
      <div class="m-section-header"><h2 class="m-section-title">الإيرادات والدفعات</h2></div>
      <div class="m-grid-2 m-section-block">
        <div class="m-card">
          <div class="m-kpi-label">إجمالي الإيرادات</div>
          <div class="m-kpi-value ltr-inline">${gross.toLocaleString('en-US')} π</div>
        </div>
        <div class="m-card">
          <div class="m-kpi-label">الصافي بعد العمولات (5%)</div>
          <div class="m-kpi-value ltr-inline" style="color:var(--secondary-dark);">${net.toLocaleString('en-US')} π</div>
        </div>
      </div>
      <div class="m-chart-box"><canvas id="mRevenueBarChart" width="420" height="175"></canvas></div>
    `;
  }

  function mDrawRevenueChart() {
    const canvas = document.getElementById('mRevenueBarChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const items = mState.stats.monthlyRevenue;
    const w = canvas.width;
    const h = canvas.height;
    const pad = { top: 16, right: 12, bottom: 24, left: 36 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;
    const maxVal = Math.max(...items.map(i => Math.max(i.gross, i.prev))) * 1.15;
    ctx.clearRect(0, 0, w, h);
    const groupW = plotW / items.length;
    items.forEach((it, idx) => {
      const x0 = pad.left + idx * groupW + groupW * 0.16;
      const barW = groupW * 0.28;
      const prevH = (it.prev / maxVal) * plotH;
      const currH = (it.gross / maxVal) * plotH;
      ctx.fillStyle = '#d6c2e6';
      ctx.fillRect(x0, pad.top + plotH - prevH, barW, prevH);
      ctx.fillStyle = '#8E44AD';
      ctx.fillRect(x0 + barW + 4, pad.top + plotH - currH, barW, currH);
      ctx.fillStyle = '#2C3E50';
      ctx.font = '10.5px Cairo';
      ctx.fillText(it.month, x0, h - 6);
    });
  }

  function mRenderSettingsPage() {
    return `
      <div class="m-section-header"><h2 class="m-section-title">الإعدادات والمتجر</h2></div>
      <div class="m-card">
        <div style="font-size:12.5px;">اسم المتجر: <strong>${escapeHtml(mState.merchant.name)}</strong></div>
        <div style="font-size:12.5px;">المدينة: <strong>${escapeHtml(mState.merchant.city)}</strong></div>
      </div>
    `;
  }

  function mOpenModal(html) {
    document.getElementById('merchantModalBox').innerHTML = html;
    document.getElementById('merchantModalBackdrop').classList.add('open');
  }

  function mCloseModal(e) {
    if (e && e.target !== document.getElementById('merchantModalBackdrop')) return;
    document.getElementById('merchantModalBackdrop').classList.remove('open');
  }

  function mOpenProfileModal() {
    mOpenModal(`<h3 style="margin-bottom:10px;font-size:15px;">تعديل الملف الشخصي</h3><button type="button" class="m-btn m-btn-primary m-btn-sm" onclick="mCloseModal()">إغلاق</button>`);
  }

  function mOpenNotificationsModal() {
    mState.notifications.forEach(n => n.unread = false);
    mSaveState();
    mOpenModal(`<h3 style="margin-bottom:10px;font-size:15px;">إشعارات التاجر</h3>${mState.notifications.map(n => `<div class="m-order-item">${escapeHtml(n.text)}</div>`).join('')}<button type="button" class="m-btn m-btn-primary m-btn-sm m-btn-full" onclick="mCloseModal()">إغلاق</button>`);
  }

  function mOpenActivityModal() {
    mOpenModal(`<h3 style="margin-bottom:10px;font-size:15px;">سجل الأنشطة</h3>${mState.activities.map(a => `<div style="padding:6px 0;font-size:12px;">• ${escapeHtml(a)}</div>`).join('')}<button type="button" class="m-btn m-btn-primary m-btn-sm m-btn-full" onclick="mCloseModal()">إغلاق</button>`);
  }

  function mLogoutDemo() {
    alert('تم تسجيل الخروج بنجاح');
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function navigateTo(pageKey) {
    stopQrCameraScanner();
    if (pageKey !== activePage) previousPage = activePage;
    activePage = pageKey;
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    const targetPageEl = document.getElementById(`page-${pageKey}`);
    if (targetPageEl) targetPageEl.classList.add("active");
    document.getElementById("backBtn").style.display = pageKey === "home" ? "none" : "block";

    document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
    const activeNav = document.getElementById(`nav-${pageKey}`);
    if (activeNav) activeNav.classList.add("active");

    if (pageKey === "home") {
      mUpdateHeader();
      applyFilters();
      syncProductsFromSupabase();
    } else if (pageKey === "my-orders") {
      mUpdateHeader();
      renderMyOrdersPage();
    } else if (pageKey === "merchant") {
      mUpdateHeader();
      mRender();
      syncProductsFromSupabase();
    } else if (pageKey !== "product-details") {
      mUpdateHeader();
      initSubpage(pageKey);
    } else {
      mUpdateHeader();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBackFromPage() {
    if ((activePage === "product-details" || activePage === "my-orders") && previousPage && previousPage !== activePage) {
      navigateTo(previousPage);
    } else {
      navigateTo("home");
    }
  }

  syncOrdersCounter();
  updateAlertsBadges();
  mUpdateHeader();
  applyFilters();
  syncProductsFromSupabase();
</script>
</body>
</html>
