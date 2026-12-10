from selenium.webdriver.common.by import By

from tests.conftest import registrar_producto


def test_cp03_lista_vacia_muestra_mensaje(driver):
    """HU-02: with no products, the empty message is shown."""
    mensaje = driver.find_element(By.ID, "mensajeVacio")
    assert mensaje.is_displayed()
    assert mensaje.text == "No hay productos registrados."


def test_cp04_lista_muestra_varios_productos(driver):
    """HU-02: every registered product appears in the list."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)
    registrar_producto(driver, "Jabon", "Limpieza", 30, 12)

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 2


def test_cp05_editar_producto_actualiza_el_dato(driver):
    """HU-03: editing the price updates the row in the list."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)

    driver.find_element(By.CSS_SELECTOR, ".btnEditar").click()
    precio = driver.find_element(By.ID, "txtPrecio")
    precio.clear()
    precio.send_keys("75")
    driver.find_element(By.ID, "btnGuardar").click()

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 1
    assert "75" in filas[0].text
    assert driver.find_element(By.ID, "btnGuardar").text == "Guardar"


def test_cp06_eliminar_producto_con_confirmacion(driver):
    """HU-04: accepting the confirmation removes the product."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)

    driver.find_element(By.CSS_SELECTOR, ".btnEliminar").click()
    driver.switch_to.alert.accept()

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 0
    assert driver.find_element(By.ID, "mensajeVacio").is_displayed()


def test_cp07_cancelar_eliminacion_conserva_el_producto(driver):
    """HU-04: dismissing the confirmation keeps the product."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)

    driver.find_element(By.CSS_SELECTOR, ".btnEliminar").click()
    driver.switch_to.alert.dismiss()

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 1