from selenium.webdriver.common.by import By

from tests.conftest import registrar_producto


def mensaje_producto(driver):
    """Text of the message shown under the product form."""
    return driver.find_element(By.ID, "mensajeProducto").text


def test_cp18_nombre_vacio_es_rechazado(driver):
    """HU-11: a product without a name is not saved."""
    registrar_producto(driver, "   ", "Alimentos", 50, 10)

    assert mensaje_producto(driver) == "El nombre es obligatorio."
    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 0


def test_cp19_categoria_vacia_es_rechazada(driver):
    """HU-11: a product without a category is not saved."""
    registrar_producto(driver, "Arroz", "   ", 50, 10)

    assert mensaje_producto(driver) == "La categoría es obligatoria."
    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 0


def test_cp20_precio_negativo_es_rechazado(driver):
    """HU-11: a negative price is not accepted."""
    registrar_producto(driver, "Arroz", "Alimentos", -5, 10)

    assert "precio" in mensaje_producto(driver).lower()
    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 0


def test_cp21_cantidad_negativa_es_rechazada(driver):
    """HU-11: a negative quantity is not accepted."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, -3)

    assert "cantidad" in mensaje_producto(driver).lower()
    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 0


def test_cp22_nombre_duplicado_es_rechazado(driver):
    """HU-11: a second product with the same name is not saved."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)
    registrar_producto(driver, "arroz", "Alimentos", 40, 5)

    assert mensaje_producto(driver) == "Ya existe un producto con ese nombre."
    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 1