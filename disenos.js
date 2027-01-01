// Una ficha por diseño. Añadir uno = pieza ligera (piezas_web.py) + foto + esta ficha.
// real: true cuando la foto sea de la pieza impresa; cambia el aviso.
export const DISENOS = [
  { id: "gota", nombre: "Gota", titulo: "Gota", frase: "Pliegues que giran y se abren como una flor.", sala: "#2f4a8a", tinta: "#e8eeff", bobina: "#6f93ea",
    colores: { pantalla: "#f3efe6", base: "#f3efe6" }, luz: { parte: "pantalla", tono: "#ffb469", fuerza: 1.15 }, tonos: { partes: ["base"], lista: ["#f3efe6", "#22252b", "#c98d4a"] },
    datos: [["Medidas", "12,6 cm de ancho y 17,5 de alto"], ["Se compone de", "Pantalla, base y luz por USB"], ["Lo hacemos tuyo", "Altura, giro, pliegues y color de la base"], ["Solo necesito saber", "Dónde irá y qué luz te gusta"]] },
  { id: "castillo", nombre: "Castillo", titulo: "El castillo de Cifuentes", frase: "La piedra de tu pueblo, con luz dentro.", sala: "#5d3f8c", tinta: "#f7eaff", bobina: "#a884dd", giro: -.15,
    colores: { castillo: "#cbb896", cerro: "#8a8166" }, luz: { parte: "castillo", tono: "#ff8a3a", fuerza: .16, punto: [0, .42, 0] },
    datos: [["Medidas", "20,7 × 19,3 cm y 12,5 de alto"], ["Se compone de", "Castillo, cerro, tapa y luz por USB"], ["Lo hacemos tuyo", "Otro edificio: una ermita, tu casa, la plaza"], ["Solo necesito", "Fotos por los cuatro lados"]] },
  { id: "foto", nombre: "Tu foto", titulo: "Tu foto, encendida", frase: "Apagada es un marco. La enciendes y aparece la imagen.", sala: "#87253a", tinta: "#ffe9df", bobina: "#dd5470", giro: .45, vaiven: true,
    colores: { caja: "#f1ede4", marco: "#f1ede4" }, luz: { foto: true, tono: "#ffb878", fuerza: .95 }, tonos: { partes: ["caja", "marco"], lista: ["#f1ede4", "#22252b", "#8a5a34"] },
    datos: [["Medidas", "13,4 × 16,4 cm y 4 cm de fondo"], ["Se compone de", "Caja, imagen en relieve, marco y luz por USB"], ["Lo hacemos tuyo", "Tu pareja, tu familia, tu mascota o un lugar"], ["Solo necesito", "Una foto clara y con buena luz"]] },
  { id: "coche", nombre: "Tu coche", titulo: "Tu coche, en el llavero", frase: "Entero, con su color y su matrícula.", sala: "#f5b70a", tinta: "#1d1703", bobina: "#ffc92e", giro: 2.3, brillo: .38,
    colores: { negro: "#1a1b1e", gris: "#8d9299", rojo: "#c1121f", blanco: "#f4f4f1" },
    datos: [["Medidas", "8,2 cm de largo y 3,4 de ancho"], ["Se compone de", "Una sola pieza, hasta cuatro colores"], ["Lo hacemos tuyo", "Modelo, color, llantas y matrícula"], ["Solo necesito", "Fotos de frente, detrás, de lado y desde arriba"]] },
  { id: "resenas", nombre: "Reseñas", titulo: "¿Qué tal hoy?", frase: "Tus clientes acercan el móvil y dejan su reseña.", sala: "#f3a9b6", tinta: "#12332a", bobina: "#ff8fa4", giro: -.35, vaiven: true, rotulo: "Café Olmo",
    colores: { fondo: "#1f4d3a", claro: "#f4efe2", detalle: "#d08a3e", pie: "#1f4d3a" }, tonos: { partes: ["fondo", "pie"], lista: ["#1f4d3a", "#23272f", "#7a2030"] },
    datos: [["Medidas", "10,6 × 6,6 cm y 16 de alto"], ["Se compone de", "Placa, pie y etiqueta sin contacto. Sin cables"], ["Lo hacemos tuyo", "Nombre, colores, dibujo y texto de tu negocio"], ["Solo necesito", "El enlace de tu ficha de Google"]] },
];
export const PASOS = [["Me la cuentas", "Para quién es, dónde irá y de qué tamaño."], ["La diseño a medida", "Con tus fotos y tus medidas."], ["La ves antes de hacerla", "Aquí mismo, en 3D, y cambiamos lo que haga falta."], ["Compruebo el diseño", "Grosores, encajes y que no se vuelque."], ["La imprimo", "Empiezo cuando me dices que sí."]];
