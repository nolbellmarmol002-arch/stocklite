from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select

from tests.conftest import registrar_producto


def test_cp12_buscar_por_nombre_reduce_la_lista(driver):
    """HU-09: typing part of a name leaves only the matching products."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)
    registrar_producto(driver, "Jabon", "Limpieza", 30, 12)

    driver.find_element(By.ID, "txtBuscar").send_keys("arr")

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 1
    assert "Arroz" in filas[0].text


def test_cp13_filtrar_por_categoria(driver):
    """HU-09: choosing a category shows only the products of that category."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)
    registrar_producto(driver, "Jabon", "Limpieza", 30, 12)

    Select(driver.find_element(By.ID, "selFiltroCategoria")).select_by_value("Limpieza")

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 1
    assert "Jabon" in filas[0].text


def test_cp14_busqueda_sin_resultados_muestra_mensaje(driver):
    """HU-09: a search with no match shows the 'no match' message."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)

    driver.find_element(By.ID, "txtBuscar").send_keys("zzz")

    mensaje = driver.find_element(By.ID, "mensajeVacio")
    assert mensaje.is_displayed()
    assert mensaje.text == "Ningún producto coincide con la búsqueda."


def test_cp15_limpiar_filtros_muestra_todos(driver):
    """HU-09: the Limpiar button brings back the full list."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 10)
    registrar_producto(driver, "Jabon", "Limpieza", 30, 12)

    driver.find_element(By.ID, "txtBuscar").send_keys("arr")
    driver.find_element(By.ID, "btnLimpiarFiltros").click()

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert len(filas) == 2


def test_cp16_stock_bajo_muestra_alerta(driver):
    """HU-10: a product with 5 units or less shows the low stock label."""
    registrar_producto(driver, "Sal", "Alimentos", 20, 5)

    filas = driver.find_elements(By.CSS_SELECTOR, "#cuerpoProductos tr")
    assert "stock-bajo" in filas[0].get_attribute("class")
    etiquetas = driver.find_elements(By.CLASS_NAME, "etiqueta-stock-bajo")
    assert len(etiquetas) == 1


def test_cp17_stock_suficiente_no_muestra_alerta(driver):
    """HU-10: a product with 6 units has no low stock label."""
    registrar_producto(driver, "Arroz", "Alimentos", 50, 6)

    etiquetas = driver.find_elements(By.CLASS_NAME, "etiqueta-stock-bajo")
    assert len(etiquetas) == 0