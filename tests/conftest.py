import pathlib

import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By

# Path of the app's index.html, built from this file's location
RUTA_APP = pathlib.Path(__file__).resolve().parent.parent / "index.html"


@pytest.fixture
def driver():
    """Open Chrome with the app loaded and an empty localStorage."""
    navegador = webdriver.Chrome()
    navegador.maximize_window()
    navegador.get(RUTA_APP.as_uri())
    # Start every test from zero
    navegador.execute_script("localStorage.clear();")
    navegador.refresh()
    yield navegador
    navegador.quit()


def registrar_producto(driver, nombre, categoria, precio, cantidad):
    """Fill the product form and press Guardar."""
    driver.find_element(By.ID, "txtNombre").send_keys(nombre)
    driver.find_element(By.ID, "txtCategoria").send_keys(categoria)
    driver.find_element(By.ID, "txtPrecio").send_keys(str(precio))
    driver.find_element(By.ID, "txtCantidad").send_keys(str(cantidad))
    driver.find_element(By.ID, "btnGuardar").click()