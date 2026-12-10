from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select

from tests.conftest import registrar_producto


def registrar_movimiento(driver, tipo, cantidad):
    """Choose the type, type the quantity and press Registrar movimiento."""
    Select(driver.find_element(By.ID, "selTipo")).select_by_value(tipo)
    campo = driver.find_element(By.ID, "txtCantidadMovimiento")
    campo.clear()
    campo.send_keys(str(cantidad))
    driver.find_element(By.ID, "btnRegistrarMovimiento").click()


def cantidad_en_lista(driver):
    """Quantity shown in the first row of the inventory (4th column)."""
    celda = driver.find_element(By.CSS_SELECTOR, "#cuerpoProductos tr td:nth-child(4)")
    return int(celda.text.split()[0])


def test_cp08_entrada_aumenta_la_existencia(driver):
    """HU-05: an entry of 5 on a product with 10 leaves 15."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)

    registrar_movimiento(driver, "entrada", 5)

    assert cantidad_en_lista(driver) == 15
    assert "Existencia actual: 15" in driver.find_element(By.ID, "mensajeMovimiento").text


def test_cp09_salida_disminuye_la_existencia(driver):
    """HU-06: an exit of 3 on a product with 10 leaves 7."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)

    registrar_movimiento(driver, "salida", 3)

    assert cantidad_en_lista(driver) == 7


def test_cp10_salida_mayor_a_la_existencia_es_rechazada(driver):
    """HU-07: an exit bigger than the stock shows an error and changes nothing."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)

    registrar_movimiento(driver, "salida", 100)

    mensaje = driver.find_element(By.ID, "mensajeMovimiento")
    assert "No hay suficiente existencia" in mensaje.text
    assert cantidad_en_lista(driver) == 10
    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoHistorial tr")
    assert len(filas) == 0


def test_cp11_historial_muestra_los_movimientos(driver):
    """HU-08: each movement appears in the history, newest first."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)

    registrar_movimiento(driver, "entrada", 5)
    registrar_movimiento(driver, "salida", 3)

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoHistorial tr")
    assert len(filas) == 2
    assert "Salida" in filas[0].text
    assert "Entrada" in filas[1].text
    assert "Arroz" in filas[0].text