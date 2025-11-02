document.addEventListener("DOMContentLoaded", () => {
  const botones = document.querySelectorAll(".libro button");
  const resultado = document.createElement("section");
  resultado.id = "resultado-compras";
  resultado.innerHTML = `
    <h2>🛒 Tu compra</h2>
    <div class="resultados">
      <ul id="lista-carrito"></ul>
      <p><strong>Total sin descuento:</strong> $<span id="total-sin-desc">0</span></p>
      <p><strong>Descuento aplicado:</strong> $<span id="descuento">0</span></p>
      <p><strong>Total final:</strong> $<span id="total-final">0</span></p>
    </div>
  `;
  document.querySelector("main").appendChild(resultado);

  let carrito = [];

  function actualizarTotales() {
    const listaCarrito = document.getElementById("lista-carrito");
    listaCarrito.innerHTML = "";

    carrito.forEach((item, index) => {
      const li = document.createElement("li");
      li.innerHTML = `${item.nombre} - $${item.precio.toLocaleString("es-AR")} x ${item.cantidad} 
        <button class="eliminar" data-index="${index}">Eliminar</button>`;
      listaCarrito.appendChild(li);
    });

    document.querySelectorAll(".eliminar").forEach(btn => {
      btn.addEventListener("click", () => {
        carrito.splice(btn.dataset.index, 1);
        actualizarTotales();
      });
    });

    const { descuento, totalFinal } = calcularPromocion(carrito);
    const totalSinDesc = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    document.getElementById("total-sin-desc").textContent = totalSinDesc.toLocaleString("es-AR");
    document.getElementById("descuento").textContent = descuento.toLocaleString("es-AR");
    document.getElementById("total-final").textContent = totalFinal.toLocaleString("es-AR");
  }

  // Función para calcular la mejor promoción
function calcularPromocion(carrito) {

    let preciosExpand = [];
  carrito.forEach(item => {
    for (let i = 0; i < item.cantidad; i++) preciosExpand.push(item.precio);
  });
  preciosExpand.sort((a, b) => a - b);

  const total = preciosExpand.reduce((a, b) => a + b, 0);
  let descuentos = [];

  if (preciosExpand.length >= 2) {
    let descuento = 0;
    for (let i = 1; i < preciosExpand.length; i += 2) descuento += preciosExpand[i] * 0.5;
    descuentos.push({ nombre: "2x50%", valor: descuento });
  }

  if (preciosExpand.length >= 3) {
    let descuento = 0;
    for (let i = 2; i < preciosExpand.length; i += 3) descuento += preciosExpand[i];
    descuentos.push({ nombre: "3x2", valor: descuento });
  }

  if (total > 30000) descuentos.push({ nombre: "20%", valor: total * 0.2 });

  // Elegir la promo que genere mayor descuento
  let mejorDescuento = descuentos.length ? descuentos.reduce((a, b) => (a.valor > b.valor ? a : b)).valor : 0;

  return { descuento: mejorDescuento, totalFinal: total - mejorDescuento };
}

  botones.forEach((boton) => {
    boton.addEventListener("click", () => {
      const articulo = boton.closest(".libro");
      const nombre = articulo.querySelector("h3").textContent;
      const precioTexto = articulo.querySelector("p:nth-of-type(2)").textContent;
      const precio = parseFloat(precioTexto.replace("$","").replace(".","").replace(",","."));
      const cantidad = parseInt(articulo.querySelector(".cantidad").value || 1);

      const existente = carrito.find(item => item.nombre === nombre);
      if (existente) {
        existente.cantidad += cantidad;
      } else {
        carrito.push({nombre, precio, cantidad});
      }

      actualizarTotales();
    });
  });

});
