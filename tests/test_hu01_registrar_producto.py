from selenium.webdriver.common.by import By

from tests.conftest import registrar_producto


def test_cp01_registrar_producto_aparece_en_lista(driver):
    """HU-01: a valid product is saved and shown in the inventory list."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 1
    assert "Arroz" in filas[0].text
    assert "Alimentos" in filas[0].text

    mensaje = driver.find_element(By.ID, "mensajeProducto").text
    assert mensaje == "Producto guardado correctamente."


def test_cp02_producto_persiste_al_recargar(driver):
    """HU-01 and RNF-03: the product is still there after reloading the page."""
    registrar_producto(driver, "Sal", "Alimentos", 20, 8)

    driver.refresh()

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 1
    assert "Sal" in filas[0].text
