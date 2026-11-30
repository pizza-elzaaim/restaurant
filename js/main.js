/* ===== تشغيل الموقع (ترتيب البدء) ===== */
fillStaticContent();
if (!threePizza()) { cssPizzaBuild(); cssPizzaControl(); }
initNavbar();
initMenu();
initCart();
initOrder();
initGallery();
initReveal();
