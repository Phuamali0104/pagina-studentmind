/* =========================================================
   StudentMind Connect - Catálogo y motor de coherencia del Test Diagnóstico
   Lo usan la versión web (encuesta*.html) y la app móvil (encuesta/html encuesta/etapa*.html).

   - CARRERAS: qué cursos tiene cada carrera (los cursos de la Etapa 1 dependen de la carrera).
   - CURSOS: temas y mini evaluación (3 preguntas) de cada curso. Cada pregunta mide un tema,
     así las fortalezas y los temas por reforzar salen de lo que la persona respondió.
   - REGLAS: combinaciones de respuestas que se contradicen y no se permiten.
   - diagnosticar(): calcula los resultados a partir de TODAS las respuestas.
   ========================================================= */
(function (global) {
    'use strict';

    var CICLOS = ['1° - 2° ciclo', '3° - 4° ciclo', '5° - 6° ciclo', '7° - 8° ciclo', '9° ciclo o más'];

    var CARRERAS = {
        'Ingeniería de Sistemas de Información': ['Cálculo I', 'Física I', 'Programación', 'Estadística', 'Bases de datos', 'Estructuras de datos', 'Redes de computadoras', 'Inglés'],
        'Ingeniería de Software': ['Cálculo I', 'Programación', 'Estadística', 'Estructuras de datos', 'Bases de datos', 'Ingeniería de requisitos', 'Inglés'],
        'Ingeniería Civil': ['Cálculo I', 'Cálculo II', 'Física I', 'Estática', 'Resistencia de materiales', 'Mecánica de suelos', 'Inglés'],
        'Ingeniería Industrial': ['Cálculo I', 'Cálculo II', 'Física I', 'Estadística', 'Contabilidad general', 'Investigación de operaciones', 'Inglés'],
        'Administración y Negocios Internacionales': ['Matemática básica', 'Contabilidad general', 'Microeconomía', 'Estadística', 'Marketing', 'Finanzas', 'Inglés'],
        'Contabilidad y Finanzas': ['Matemática básica', 'Contabilidad general', 'Microeconomía', 'Estadística', 'Finanzas', 'Tributación', 'Inglés'],
        'Economía': ['Matemática básica', 'Cálculo I', 'Microeconomía', 'Macroeconomía', 'Estadística', 'Finanzas', 'Inglés'],
        'Psicología': ['Bases biológicas de la conducta', 'Psicología del desarrollo', 'Estadística', 'Métodos de investigación', 'Psicología social', 'Redacción académica', 'Inglés'],
        'Medicina Humana': ['Biología celular', 'Anatomía', 'Bioquímica', 'Fisiología', 'Estadística', 'Inglés'],
        'Derecho': ['Redacción académica', 'Derecho constitucional', 'Derecho civil', 'Derecho penal', 'Inglés'],
        'Arquitectura': ['Matemática básica', 'Geometría descriptiva', 'Física I', 'Historia de la arquitectura', 'Inglés'],
        'Comunicación y Marketing': ['Redacción académica', 'Teoría de la comunicación', 'Marketing', 'Marketing digital', 'Estadística', 'Inglés']
    };

    /* p: pregunta · f: dato o fórmula · o: alternativas · c: índice correcto · t: índice del tema que mide */
    var CURSOS = {
        'Matemática básica': {
            temas: ['Ecuaciones e inecuaciones', 'Funciones y gráficas', 'Porcentajes y proporciones', 'Logaritmos y exponenciales'],
            preguntas: [
                { p: 'Resuelve la ecuación:', f: '3x − 7 = 11', o: ['x = 4/3', 'x = 6', 'x = 18', 'x = −6'], c: 1, t: 0 },
                { p: 'Un producto de S/ 200 tiene 15% de descuento. ¿Cuánto se paga?', f: '200 − 15% de 200', o: ['S/ 185', 'S/ 170', 'S/ 30', 'S/ 175'], c: 1, t: 2 },
                { p: '¿Cuál es el valor de este logaritmo?', f: 'log₂(8) = ?', o: ['2', '4', '3', '16'], c: 2, t: 3 }
            ]
        },
        'Cálculo I': {
            temas: ['Límites y continuidad', 'Derivadas y reglas de derivación', 'Aplicaciones de la derivada', 'Integrales indefinidas'],
            preguntas: [
                { p: '¿Cuál es el valor del límite?', f: 'lím (x→2) (x² − 4)/(x − 2)', o: ['0', '4', 'No existe', '2'], c: 1, t: 0 },
                { p: '¿Cuál es la derivada de la función?', f: 'f(x) = 3x² + 5x', o: ['6x + 5', '3x + 5', '6x² + 5', 'x³ + 5x'], c: 0, t: 1 },
                { p: '¿Cuál es el resultado de la integral?', f: '∫ x dx = ?', o: ['x² + C', '2x + C', 'x²/2 + C', 'ln(x) + C'], c: 2, t: 3 }
            ]
        },
        'Cálculo II': {
            temas: ['Técnicas de integración', 'Integrales dobles y triples', 'Cambio de coordenadas (polares, cilíndricas y esféricas)', 'Series y sucesiones'],
            preguntas: [
                { p: '¿Qué técnica conviene para resolver esta integral?', f: '∫ x·eˣ dx', o: ['Sustitución trigonométrica', 'Integración por partes', 'Fracciones parciales', 'Ninguna, es inmediata'], c: 1, t: 0 },
                { p: '¿Cuánto vale la integral doble?', f: '∫₀¹ ∫₀² 1 dy dx', o: ['1', '3', '2', '0'], c: 2, t: 1 },
                { p: 'En coordenadas polares, ¿a qué equivale x² + y²?', f: 'x = r·cos θ,  y = r·sen θ', o: ['r²', 'r', '2r·cos θ', 'tan θ'], c: 0, t: 2 }
            ]
        },
        'Física I': {
            temas: ['Cinemática', 'Leyes de Newton', 'Trabajo y energía', 'Cantidad de movimiento'],
            preguntas: [
                { p: 'Un auto viaja a 20 m/s constante durante 5 s. ¿Qué distancia recorre?', f: 'd = v · t', o: ['4 m', '25 m', '100 m', '200 m'], c: 2, t: 0 },
                { p: 'Según la segunda ley de Newton, ¿cómo se calcula la fuerza neta?', f: 'F = ?', o: ['m / a', 'm · a', 'm · v²', '½ m · a'], c: 1, t: 1 },
                { p: '¿Cuál es la unidad de trabajo y energía en el Sistema Internacional?', f: 'W = F · d · cos θ', o: ['Watt (W)', 'Pascal (Pa)', 'Newton (N)', 'Joule (J)'], c: 3, t: 2 }
            ]
        },
        'Estática': {
            temas: ['Equilibrio de partículas', 'Momento de una fuerza', 'Diagramas de cuerpo libre', 'Armaduras y centroides'],
            preguntas: [
                { p: '¿Qué condición cumple un cuerpo rígido en equilibrio?', f: 'ΣF = ?  ·  ΣM = ?', o: ['ΣF = 0 y ΣM = 0', 'Solo ΣF = 0', 'ΣF = m·a', 'Solo ΣM = 0'], c: 0, t: 0 },
                { p: 'Una fuerza de 50 N actúa a 2 m de un punto, perpendicular al brazo. ¿Cuál es el momento?', f: 'M = F · d', o: ['25 N·m', '52 N·m', '100 N·m', '48 N·m'], c: 2, t: 1 },
                { p: 'En un diagrama de cuerpo libre se dibujan:', f: 'DCL', o: ['Solo las fuerzas internas', 'Todas las fuerzas externas que actúan sobre el cuerpo', 'Solo el peso', 'Las velocidades del cuerpo'], c: 1, t: 2 }
            ]
        },
        'Resistencia de materiales': {
            temas: ['Esfuerzo y deformación', 'Ley de Hooke y módulo de elasticidad', 'Flexión en vigas', 'Torsión'],
            preguntas: [
                { p: 'Una barra de 0.01 m² soporta una carga axial de 20 kN. ¿Cuál es el esfuerzo normal?', f: 'σ = P / A', o: ['200 kPa', '2 MPa', '20 MPa', '0.2 MPa'], c: 1, t: 0 },
                { p: 'En la zona elástica, la Ley de Hooke establece que:', f: 'σ = E · ε', o: ['El esfuerzo es proporcional a la deformación', 'La deformación es siempre permanente', 'El esfuerzo no depende del material', 'El material se rompe'], c: 0, t: 1 },
                { p: 'En una viga simplemente apoyada con carga al centro, el momento flector máximo está:', f: 'Viga de luz L, carga P al centro', o: ['En los apoyos', 'A L/4', 'En el centro de la viga', 'Es igual en toda la viga'], c: 2, t: 2 }
            ]
        },
        'Mecánica de suelos': {
            temas: ['Propiedades índice del suelo', 'Clasificación de suelos (SUCS)', 'Permeabilidad', 'Consolidación y asentamientos'],
            preguntas: [
                { p: 'El contenido de humedad de un suelo se define como:', f: 'w = ?', o: ['Peso del agua / peso de sólidos', 'Volumen de vacíos / volumen total', 'Peso del agua / peso total', 'Volumen de agua / volumen de vacíos'], c: 0, t: 0 },
                { p: 'En el sistema SUCS, el símbolo "CL" corresponde a:', f: 'Clasificación SUCS', o: ['Grava limpia', 'Arena limosa', 'Arcilla de baja plasticidad', 'Limo orgánico'], c: 2, t: 1 },
                { p: '¿Qué suelo tiene, por lo general, mayor permeabilidad?', f: 'Coeficiente k', o: ['Arcilla', 'Limo', 'Arena gruesa', 'Arcilla compactada'], c: 2, t: 2 }
            ]
        },
        'Programación': {
            temas: ['Variables y tipos de datos', 'Condicionales', 'Bucles', 'Funciones'],
            preguntas: [
                { p: '¿Qué valor tiene x al final?', f: 'x = 5;  x = x + 3;  x = x * 2;', o: ['13', '16', '10', '11'], c: 1, t: 0 },
                { p: '¿Cuántas veces se ejecuta el cuerpo de este bucle?', f: 'for (i = 0; i < 4; i++) { ... }', o: ['3', '5', '4', 'Infinitas'], c: 2, t: 2 },
                { p: '¿Qué imprime el código si nota = 14?', f: 'if (nota >= 11) print("Aprobado") else print("Desaprobado")', o: ['Desaprobado', 'Aprobado', 'Nada', 'Error'], c: 1, t: 1 }
            ]
        },
        'Estructuras de datos': {
            temas: ['Arreglos y listas enlazadas', 'Pilas y colas', 'Árboles', 'Complejidad algorítmica (Big O)'],
            preguntas: [
                { p: '¿Qué estructura sigue el principio LIFO (último en entrar, primero en salir)?', f: 'LIFO', o: ['Cola', 'Pila', 'Árbol', 'Grafo'], c: 1, t: 1 },
                { p: '¿Cuál es la complejidad de buscar un elemento en un arreglo no ordenado?', f: 'Búsqueda lineal', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], c: 2, t: 3 },
                { p: 'En un árbol binario de búsqueda, los valores menores que la raíz están:', f: 'BST', o: ['En el subárbol derecho', 'En el subárbol izquierdo', 'En las hojas solamente', 'En cualquier lugar'], c: 1, t: 2 }
            ]
        },
        'Bases de datos': {
            temas: ['Modelo entidad-relación', 'Consultas SQL', 'Normalización', 'Llaves primarias y foráneas'],
            preguntas: [
                { p: '¿Qué instrucción SQL se usa para obtener datos de una tabla?', f: '___ * FROM alumnos;', o: ['GET', 'SELECT', 'SHOW', 'FETCH'], c: 1, t: 1 },
                { p: 'Una llave primaria (PK) debe ser:', f: 'PRIMARY KEY', o: ['Única y no nula', 'Repetible', 'Siempre de texto', 'Opcional'], c: 0, t: 3 },
                { p: '¿Qué busca principalmente la normalización?', f: '1FN · 2FN · 3FN', o: ['Aumentar la redundancia', 'Reducir la redundancia y las anomalías', 'Eliminar las relaciones', 'Acelerar el hardware'], c: 1, t: 2 }
            ]
        },
        'Redes de computadoras': {
            temas: ['Modelo OSI y TCP/IP', 'Direccionamiento IP y subredes', 'Protocolos (HTTP, DNS, DHCP)', 'Dispositivos de red'],
            preguntas: [
                { p: '¿En qué capa del modelo OSI trabaja un router?', f: 'Modelo OSI', o: ['Física', 'Enlace de datos', 'Red', 'Aplicación'], c: 2, t: 0 },
                { p: '¿Qué protocolo traduce nombres de dominio a direcciones IP?', f: 'www.ejemplo.com → 93.184.216.34', o: ['DHCP', 'DNS', 'FTP', 'SMTP'], c: 1, t: 2 },
                { p: '¿Cuántas direcciones de host utilizables tiene una red /24?', f: '192.168.1.0/24', o: ['256', '254', '255', '128'], c: 1, t: 1 }
            ]
        },
        'Ingeniería de requisitos': {
            temas: ['Requisitos funcionales y no funcionales', 'Técnicas de levantamiento', 'Historias de usuario', 'Validación de requisitos'],
            preguntas: [
                { p: '"El sistema debe responder en menos de 2 segundos" es un requisito:', f: 'Clasificación', o: ['Funcional', 'No funcional', 'De negocio', 'Ninguno'], c: 1, t: 0 },
                { p: '¿Cuál es el formato típico de una historia de usuario?', f: 'Historia de usuario', o: ['Como <rol> quiero <acción> para <beneficio>', 'Si <condición> entonces <acción>', 'Entrada → Proceso → Salida', 'Caso de prueba + resultado'], c: 0, t: 2 },
                { p: '¿Qué técnica consiste en conversar directamente con los interesados?', f: 'Levantamiento', o: ['Prototipado', 'Entrevista', 'Pruebas unitarias', 'Despliegue'], c: 1, t: 1 }
            ]
        },
        'Estadística': {
            temas: ['Medidas de tendencia central', 'Medidas de dispersión', 'Probabilidad', 'Distribución normal'],
            preguntas: [
                { p: '¿Cuál es la media de estos datos?', f: '4, 6, 8, 10, 12', o: ['6', '10', '8', '40'], c: 2, t: 0 },
                { p: 'Al lanzar un dado, ¿cuál es la probabilidad de obtener un número par?', f: 'P(par) = ?', o: ['1/6', '1/2', '1/3', '2/3'], c: 1, t: 2 },
                { p: 'En una distribución normal, ¿qué porcentaje aproximado de datos está a ±1 desviación estándar de la media?', f: 'μ ± σ', o: ['50%', '68%', '95%', '99.7%'], c: 1, t: 3 }
            ]
        },
        'Contabilidad general': {
            temas: ['Ecuación contable', 'Partida doble y asientos', 'Estados financieros', 'Cuentas del activo y pasivo'],
            preguntas: [
                { p: '¿Cuál es la ecuación contable fundamental?', f: '___ = ___ + ___', o: ['Activo = Pasivo + Patrimonio', 'Pasivo = Activo + Patrimonio', 'Activo = Ingresos − Gastos', 'Patrimonio = Activo + Pasivo'], c: 0, t: 0 },
                { p: 'Según la partida doble, en todo asiento:', f: 'Debe / Haber', o: ['El debe es mayor que el haber', 'El total del debe es igual al total del haber', 'Solo se registra el debe', 'El haber siempre es cero'], c: 1, t: 1 },
                { p: '¿Qué estado financiero muestra la utilidad o pérdida de un periodo?', f: 'Estados financieros', o: ['Estado de situación financiera', 'Estado de resultados', 'Flujo de efectivo', 'Libro diario'], c: 1, t: 2 }
            ]
        },
        'Microeconomía': {
            temas: ['Oferta y demanda', 'Elasticidad', 'Costos de producción', 'Estructuras de mercado'],
            preguntas: [
                { p: 'Si el precio de un bien sube (todo lo demás constante), la cantidad demandada:', f: 'Ley de la demanda', o: ['Aumenta', 'Disminuye', 'No cambia', 'Se duplica'], c: 1, t: 0 },
                { p: 'Si la elasticidad precio de la demanda es mayor que 1, la demanda es:', f: '|Ed| > 1', o: ['Inelástica', 'Unitaria', 'Elástica', 'Perfectamente inelástica'], c: 2, t: 1 },
                { p: '¿Qué estructura de mercado tiene un solo vendedor?', f: 'Mercados', o: ['Competencia perfecta', 'Oligopolio', 'Monopolio', 'Competencia monopolística'], c: 2, t: 3 }
            ]
        },
        'Macroeconomía': {
            temas: ['PBI y cuentas nacionales', 'Inflación', 'Política monetaria', 'Política fiscal'],
            preguntas: [
                { p: 'El PBI mide:', f: 'Producto Bruto Interno', o: ['La deuda del país', 'El valor de los bienes y servicios finales producidos en un país', 'Solo las exportaciones', 'El dinero en circulación'], c: 1, t: 0 },
                { p: 'La inflación es:', f: 'IPC', o: ['La caída general de precios', 'El aumento sostenido del nivel general de precios', 'El aumento del desempleo', 'El crecimiento del PBI'], c: 1, t: 1 },
                { p: 'Si el banco central sube la tasa de interés de referencia, busca principalmente:', f: 'Política monetaria', o: ['Aumentar la inflación', 'Reducir la inflación', 'Subir los impuestos', 'Aumentar el gasto público'], c: 1, t: 2 }
            ]
        },
        'Finanzas': {
            temas: ['Valor del dinero en el tiempo', 'Interés simple y compuesto', 'VAN y TIR', 'Riesgo y rentabilidad'],
            preguntas: [
                { p: '¿Cuánto tendrás en 2 años si inviertes S/ 1000 al 10% anual compuesto?', f: 'VF = VP · (1 + i)ⁿ', o: ['S/ 1200', 'S/ 1210', 'S/ 1100', 'S/ 1020'], c: 1, t: 1 },
                { p: 'Un proyecto conviene, según el VAN, cuando:', f: 'VAN', o: ['VAN < 0', 'VAN > 0', 'VAN = TIR', 'Nunca'], c: 1, t: 2 },
                { p: 'En general, a mayor riesgo de una inversión se espera:', f: 'Riesgo vs. rentabilidad', o: ['Menor rentabilidad', 'Mayor rentabilidad', 'Rentabilidad cero', 'No hay relación'], c: 1, t: 3 }
            ]
        },
        'Tributación': {
            temas: ['Tipos de tributos', 'Impuestos directos e indirectos', 'Obligación tributaria', 'Comprobantes de pago'],
            preguntas: [
                { p: 'Los tributos se clasifican en:', f: 'Clasificación', o: ['Impuestos, contribuciones y tasas', 'Solo impuestos', 'Multas y sanciones', 'Ingresos y gastos'], c: 0, t: 0 },
                { p: 'Un impuesto que grava el consumo y se traslada al comprador final es:', f: 'Ej.: impuesto general a las ventas', o: ['Directo', 'Indirecto', 'Una tasa', 'Una contribución'], c: 1, t: 1 },
                { p: '¿Quién es el acreedor de la obligación tributaria?', f: 'Relación jurídica tributaria', o: ['El contribuyente', 'El Estado', 'El contador', 'El banco'], c: 1, t: 2 }
            ]
        },
        'Marketing': {
            temas: ['Mezcla de marketing (4P)', 'Segmentación de mercado', 'Comportamiento del consumidor', 'Posicionamiento de marca'],
            preguntas: [
                { p: '¿Cuáles son las 4P del marketing?', f: 'Mezcla de marketing', o: ['Producto, precio, plaza y promoción', 'Personas, procesos, plan y precio', 'Producto, publicidad, prensa y páginas', 'Precio, pago, perfil y promoción'], c: 0, t: 0 },
                { p: 'Dividir el mercado en grupos con necesidades similares se llama:', f: 'Estrategia', o: ['Posicionamiento', 'Segmentación', 'Branding', 'Distribución'], c: 1, t: 1 },
                { p: 'El lugar que ocupa una marca en la mente del consumidor es su:', f: 'Concepto', o: ['Segmento', 'Precio', 'Posicionamiento', 'Canal'], c: 2, t: 3 }
            ]
        },
        'Marketing digital': {
            temas: ['Redes sociales y contenido', 'SEO y SEM', 'Métricas y analítica', 'Embudo de conversión'],
            preguntas: [
                { p: 'El SEO busca:', f: 'Search Engine Optimization', o: ['Pagar anuncios en buscadores', 'Mejorar el posicionamiento orgánico en buscadores', 'Enviar correos masivos', 'Diseñar logotipos'], c: 1, t: 1 },
                { p: 'El CTR (click-through rate) se calcula como:', f: 'CTR = ?', o: ['Clics / impresiones', 'Ventas / clics', 'Impresiones / clics', 'Seguidores / publicaciones'], c: 0, t: 2 },
                { p: 'En el embudo de conversión, la etapa en la que el usuario conoce la marca es:', f: 'Embudo', o: ['Conversión', 'Fidelización', 'Atracción / reconocimiento', 'Recompra'], c: 2, t: 3 }
            ]
        },
        'Teoría de la comunicación': {
            temas: ['Elementos del proceso comunicativo', 'Modelos de comunicación', 'Comunicación de masas', 'Semiótica'],
            preguntas: [
                { p: '¿Qué elemento es el medio físico por el que viaja el mensaje?', f: 'Proceso comunicativo', o: ['Código', 'Canal', 'Receptor', 'Contexto'], c: 1, t: 0 },
                { p: 'El modelo de Shannon y Weaver incorpora un elemento que distorsiona el mensaje:', f: 'Modelo matemático', o: ['Ruido', 'Retroalimentación emocional', 'Audiencia', 'Encuadre'], c: 0, t: 1 },
                { p: 'La semiótica estudia:', f: 'Disciplina', o: ['Los signos y su significado', 'Las audiencias de TV', 'La ortografía', 'La publicidad pagada'], c: 0, t: 3 }
            ]
        },
        'Redacción académica': {
            temas: ['Ortografía y puntuación', 'Cohesión y conectores', 'Estructura del texto argumentativo', 'Citas y referencias (APA)'],
            preguntas: [
                { p: '¿Qué oración está bien escrita?', f: 'Elige una', o: ['Haber si vienes mañana.', 'A ver si vienes mañana.', 'Aver si vienes mañana.', 'Haver si vienes mañana.'], c: 1, t: 0 },
                { p: '¿Qué conector expresa consecuencia?', f: 'Conectores', o: ['Sin embargo', 'Por lo tanto', 'Además', 'Aunque'], c: 1, t: 1 },
                { p: 'En APA 7, una cita parentética básica tiene la forma:', f: 'Cita', o: ['(Pérez, 2021)', '[Pérez 2021, p.]', 'Pérez - 2021', '(2021: Pérez)'], c: 0, t: 3 }
            ]
        },
        'Bases biológicas de la conducta': {
            temas: ['La neurona y la sinapsis', 'Neurotransmisores', 'Estructuras cerebrales', 'Sistema endocrino'],
            preguntas: [
                { p: '¿Qué parte de la neurona recibe principalmente las señales de otras neuronas?', f: 'Neurona', o: ['Axón', 'Dendritas', 'Vaina de mielina', 'Terminal sináptico'], c: 1, t: 0 },
                { p: '¿Qué neurotransmisor se asocia principalmente con el sistema de recompensa?', f: 'Neurotransmisores', o: ['Dopamina', 'GABA', 'Acetilcolina', 'Glutamato'], c: 0, t: 1 },
                { p: '¿Qué lóbulo cerebral se relaciona con la planificación y la toma de decisiones?', f: 'Corteza cerebral', o: ['Occipital', 'Temporal', 'Frontal', 'Parietal'], c: 2, t: 2 }
            ]
        },
        'Psicología del desarrollo': {
            temas: ['Teoría de Piaget', 'Teoría de Erikson', 'Desarrollo del apego', 'Adolescencia y adultez'],
            preguntas: [
                { p: 'Según Piaget, la conservación de la cantidad aparece en la etapa:', f: 'Etapas de Piaget', o: ['Sensoriomotora', 'Preoperacional', 'Operaciones concretas', 'Operaciones formales'], c: 2, t: 0 },
                { p: 'Para Erikson, el conflicto central de la adolescencia es:', f: 'Etapas psicosociales', o: ['Confianza vs. desconfianza', 'Identidad vs. confusión de roles', 'Intimidad vs. aislamiento', 'Integridad vs. desesperación'], c: 1, t: 1 },
                { p: '¿Quién propuso la teoría del apego?', f: 'Autores', o: ['John Bowlby', 'B. F. Skinner', 'Carl Rogers', 'Wilhelm Wundt'], c: 0, t: 2 }
            ]
        },
        'Métodos de investigación': {
            temas: ['Planteamiento del problema', 'Variables e hipótesis', 'Diseños de investigación', 'Muestreo'],
            preguntas: [
                { p: 'En un experimento, la variable que el investigador manipula es la:', f: 'Variables', o: ['Dependiente', 'Independiente', 'Interviniente', 'Control'], c: 1, t: 1 },
                { p: 'Un estudio que mide variables en un solo momento del tiempo es:', f: 'Diseño', o: ['Longitudinal', 'Transversal', 'Experimental puro', 'De cohorte'], c: 1, t: 2 },
                { p: 'Cuando todos los miembros de la población tienen la misma probabilidad de ser elegidos, el muestreo es:', f: 'Muestreo', o: ['Por conveniencia', 'Aleatorio simple', 'Por bola de nieve', 'Intencional'], c: 1, t: 3 }
            ]
        },
        'Psicología social': {
            temas: ['Actitudes y persuasión', 'Conformidad y obediencia', 'Prejuicios y estereotipos', 'Atribución'],
            preguntas: [
                { p: 'El experimento de Milgram estudió principalmente:', f: 'Experimentos clásicos', o: ['La conformidad', 'La obediencia a la autoridad', 'El apego', 'La memoria'], c: 1, t: 1 },
                { p: 'El experimento de las líneas de Asch estudió:', f: 'Experimentos clásicos', o: ['La conformidad grupal', 'La agresión', 'La percepción visual', 'El liderazgo'], c: 0, t: 1 },
                { p: 'Atribuir la conducta ajena a su personalidad e ignorar la situación se llama:', f: 'Sesgos', o: ['Disonancia cognitiva', 'Error fundamental de atribución', 'Efecto halo', 'Profecía autocumplida'], c: 1, t: 3 }
            ]
        },
        'Biología celular': {
            temas: ['Organelos celulares', 'Membrana y transporte', 'Ciclo celular y mitosis', 'ADN y síntesis de proteínas'],
            preguntas: [
                { p: '¿Qué organelo produce la mayor parte del ATP de la célula?', f: 'Organelos', o: ['Ribosoma', 'Mitocondria', 'Aparato de Golgi', 'Lisosoma'], c: 1, t: 0 },
                { p: 'El paso de agua a través de una membrana semipermeable se llama:', f: 'Transporte', o: ['Difusión facilitada', 'Ósmosis', 'Endocitosis', 'Transporte activo'], c: 1, t: 1 },
                { p: '¿Dónde ocurre la traducción (síntesis de proteínas)?', f: 'Dogma central', o: ['Núcleo', 'Ribosomas', 'Mitocondrias', 'Vacuolas'], c: 1, t: 3 }
            ]
        },
        'Anatomía': {
            temas: ['Sistema óseo', 'Sistema muscular', 'Sistema cardiovascular', 'Planos y terminología anatómica'],
            preguntas: [
                { p: '¿Cuál es el hueso más largo del cuerpo humano?', f: 'Sistema óseo', o: ['Tibia', 'Húmero', 'Fémur', 'Peroné'], c: 2, t: 0 },
                { p: '¿Qué plano divide el cuerpo en mitades derecha e izquierda?', f: 'Planos anatómicos', o: ['Coronal', 'Sagital', 'Transversal', 'Oblicuo'], c: 1, t: 3 },
                { p: '¿Qué cavidad del corazón bombea sangre hacia la aorta?', f: 'Corazón', o: ['Aurícula derecha', 'Ventrículo derecho', 'Aurícula izquierda', 'Ventrículo izquierdo'], c: 3, t: 2 }
            ]
        },
        'Bioquímica': {
            temas: ['Biomoléculas', 'Enzimas', 'Metabolismo de carbohidratos', 'Metabolismo de lípidos y proteínas'],
            preguntas: [
                { p: '¿Cuál es el monómero de las proteínas?', f: 'Biomoléculas', o: ['Glucosa', 'Aminoácido', 'Nucleótido', 'Ácido graso'], c: 1, t: 0 },
                { p: 'Las enzimas actúan:', f: 'Catálisis', o: ['Aumentando la energía de activación', 'Disminuyendo la energía de activación', 'Consumiéndose en la reacción', 'Solo a altas temperaturas'], c: 1, t: 1 },
                { p: '¿Cuál es el producto final de la glucólisis?', f: 'Glucosa → ?', o: ['Piruvato', 'Acetil-CoA', 'Lactosa', 'Urea'], c: 0, t: 2 }
            ]
        },
        'Fisiología': {
            temas: ['Homeostasis', 'Fisiología cardiovascular', 'Fisiología respiratoria', 'Fisiología renal'],
            preguntas: [
                { p: 'La capacidad del organismo de mantener un medio interno estable se llama:', f: 'Concepto', o: ['Metabolismo', 'Homeostasis', 'Anabolismo', 'Osmolaridad'], c: 1, t: 0 },
                { p: 'El gasto cardiaco se calcula como:', f: 'GC = ?', o: ['FC × volumen sistólico', 'Presión × resistencia', 'FC / volumen sistólico', 'Volumen sistólico − FC'], c: 0, t: 1 },
                { p: '¿Cuál es la unidad funcional del riñón?', f: 'Riñón', o: ['Alvéolo', 'Nefrona', 'Hepatocito', 'Neurona'], c: 1, t: 3 }
            ]
        },
        'Derecho constitucional': {
            temas: ['Supremacía constitucional', 'Derechos fundamentales', 'Separación de poderes', 'Garantías constitucionales'],
            preguntas: [
                { p: '¿Cuál es la norma de mayor jerarquía en un Estado constitucional?', f: 'Pirámide normativa', o: ['La ley', 'El reglamento', 'La Constitución', 'La ordenanza'], c: 2, t: 0 },
                { p: '¿Qué garantía protege la libertad individual frente a una detención arbitraria?', f: 'Procesos constitucionales', o: ['Hábeas data', 'Hábeas corpus', 'Acción de cumplimiento', 'Acción popular'], c: 1, t: 3 },
                { p: 'La clásica división de poderes del Estado comprende:', f: 'Montesquieu', o: ['Ejecutivo, Legislativo y Judicial', 'Ejecutivo, Militar y Judicial', 'Legislativo, Electoral y Fiscal', 'Solo Ejecutivo y Legislativo'], c: 0, t: 2 }
            ]
        },
        'Derecho civil': {
            temas: ['Personas y capacidad', 'Acto jurídico', 'Obligaciones', 'Contratos'],
            preguntas: [
                { p: 'La aptitud para ser titular de derechos y obligaciones se llama:', f: 'Personas', o: ['Capacidad de goce', 'Capacidad de ejercicio', 'Domicilio', 'Nacionalidad'], c: 0, t: 0 },
                { p: '¿Cuál es un requisito de validez del acto jurídico?', f: 'Acto jurídico', o: ['Que sea verbal', 'Objeto física y jurídicamente posible', 'Que intervenga un notario siempre', 'Que sea gratuito'], c: 1, t: 1 },
                { p: 'El contrato se perfecciona, por regla general, con:', f: 'Contratos', o: ['La entrega del bien', 'El consentimiento de las partes', 'El pago total', 'La inscripción registral'], c: 1, t: 3 }
            ]
        },
        'Derecho penal': {
            temas: ['Principio de legalidad', 'Teoría del delito', 'Tipicidad y antijuridicidad', 'Penas y medidas de seguridad'],
            preguntas: [
                { p: '"No hay delito ni pena sin ley previa" expresa el principio de:', f: 'Principios', o: ['Culpabilidad', 'Legalidad', 'Proporcionalidad', 'Humanidad'], c: 1, t: 0 },
                { p: 'Según la teoría del delito, el delito es una conducta:', f: 'Elementos', o: ['Típica, antijurídica y culpable', 'Solo típica', 'Inmoral y dañina', 'Prohibida por la costumbre'], c: 0, t: 1 },
                { p: 'La legítima defensa es una causa de:', f: 'Teoría del delito', o: ['Atipicidad', 'Justificación (excluye la antijuridicidad)', 'Agravación de la pena', 'Inculpabilidad'], c: 1, t: 2 }
            ]
        },
        'Geometría descriptiva': {
            temas: ['Proyecciones ortogonales', 'Vistas principales', 'Intersección de planos', 'Verdadera magnitud'],
            preguntas: [
                { p: 'En el sistema diédrico, ¿cuántas proyecciones principales se usan para definir un punto?', f: 'Sistema diédrico', o: ['1', '2', '4', '6'], c: 1, t: 0 },
                { p: 'La vista que se obtiene mirando el objeto desde arriba es la:', f: 'Vistas', o: ['Elevación frontal', 'Planta', 'Perfil', 'Isométrica'], c: 1, t: 1 },
                { p: 'Un segmento se ve en verdadera magnitud cuando es:', f: 'Proyecciones', o: ['Paralelo al plano de proyección', 'Perpendicular al plano de proyección', 'Oblicuo a todos los planos', 'Siempre, en cualquier vista'], c: 0, t: 3 }
            ]
        },
        'Historia de la arquitectura': {
            temas: ['Arquitectura clásica', 'Arquitectura medieval (románico y gótico)', 'Renacimiento', 'Movimiento moderno'],
            preguntas: [
                { p: '¿Qué orden clásico tiene capiteles con hojas de acanto?', f: 'Órdenes clásicos', o: ['Dórico', 'Jónico', 'Corintio', 'Toscano'], c: 2, t: 0 },
                { p: 'El arco apuntado y los arbotantes son característicos del estilo:', f: 'Edad Media', o: ['Románico', 'Gótico', 'Barroco', 'Neoclásico'], c: 1, t: 1 },
                { p: '¿Quién formuló los "cinco puntos de una nueva arquitectura"?', f: 'Movimiento moderno', o: ['Le Corbusier', 'Antoni Gaudí', 'Frank Lloyd Wright', 'Andrea Palladio'], c: 0, t: 3 }
            ]
        },
        'Investigación de operaciones': {
            temas: ['Programación lineal', 'Método gráfico y símplex', 'Modelos de transporte', 'Teoría de colas'],
            preguntas: [
                { p: 'En programación lineal, la función que se desea maximizar o minimizar es la:', f: 'Modelo', o: ['Restricción', 'Función objetivo', 'Variable de holgura', 'Región factible'], c: 1, t: 0 },
                { p: 'En el método gráfico, la solución óptima se encuentra en:', f: 'Región factible', o: ['El centro de la región', 'Un vértice de la región factible', 'Fuera de la región', 'El origen siempre'], c: 1, t: 1 },
                { p: 'Un modelo de transporte busca principalmente:', f: 'Orígenes → destinos', o: ['Minimizar el costo de enviar productos', 'Maximizar el inventario', 'Calcular la depreciación', 'Fijar precios de venta'], c: 0, t: 2 }
            ]
        },
        'Inglés': {
            temas: ['Gramática (tiempos verbales)', 'Vocabulario académico', 'Comprensión lectora', 'Expresión escrita'],
            preguntas: [
                { p: 'Elige la opción correcta:', f: 'She ___ to class every day.', o: ['go', 'goes', 'going', 'gone'], c: 1, t: 0 },
                { p: 'Elige la opción correcta:', f: 'Yesterday I ___ my homework.', o: ['finish', 'finishes', 'finished', 'will finish'], c: 2, t: 0 },
                { p: '¿Qué significa "however" en un texto académico?', f: 'Vocabulary', o: ['Por lo tanto', 'Sin embargo', 'Además', 'Por ejemplo'], c: 1, t: 1 }
            ]
        }
    };

    /* ---------- Utilidades de catálogo ---------- */
    function cursosDeCarrera(carrera) {
        return (CARRERAS[carrera] || []).slice();
    }
    function tieneEvaluacion(curso) { return !!CURSOS[curso]; }
    function datosCurso(curso) { return CURSOS[curso] || null; }

    /* Cursos de la Etapa 1 que se pueden diagnosticar (con mini evaluación).
       Si la persona solo marcó "Otros", se ofrecen los cursos de su carrera. */
    function cursosDiagnosticables(carrera, cursos) {
        var propios = (cursos || []).filter(tieneEvaluacion);
        return propios.length ? propios : cursosDeCarrera(carrera).filter(tieneEvaluacion);
    }

    /* Corrige la mini evaluación de un curso. respuestas = [índice | null, ...] */
    function evaluar(curso, respuestas) {
        var d = CURSOS[curso];
        if (!d) return null;
        var bien = [], mal = [], correctas = 0;
        d.preguntas.forEach(function (q, i) {
            var tema = d.temas[q.t];
            if (respuestas && respuestas[i] === q.c) { correctas++; if (bien.indexOf(tema) < 0) bien.push(tema); }
            else if (mal.indexOf(tema) < 0) mal.push(tema);
        });
        bien = bien.filter(function (t) { return mal.indexOf(t) < 0; });
        return { correctas: correctas, total: d.preguntas.length, pct: Math.round(correctas / d.preguntas.length * 100), temasBien: bien, temasMal: mal };
    }

    /* ---------- Reglas de coherencia entre respuestas ----------
       Cada regla devuelve un mensaje si la opción contradice otra respuesta (y se bloquea). */
    var REGLAS = {
        organizacion: function (a, valor) {
            if (a.planificacion === 'Sí, siempre' && valor === 'No llevo un control fijo')
                return 'Indicaste que siempre planificas tus sesiones; elige cómo registras esa planificación.';
        },
        preparacion: function (a, valor) {
            if (a.planificacion === 'Casi nunca' && valor === 'Estudio con anticipación y un plan.')
                return 'En la etapa de hábitos dijiste que casi nunca planificas tus sesiones de estudio.';
        },
        practica: function (a, valor) {
            if ((a.metodos || []).indexOf('Ejercicios o práctica') >= 0 && valor === 'Nunca.')
                return 'Marcaste "Ejercicios o práctica" entre tus métodos de estudio más frecuentes.';
        },
        resolverDudas: function (a, valor) {
            if (a.pedirAyuda === 'Nunca, prefiero resolverlo solo(a).' &&
                (valor === 'Pregunto a mis compañeros.' || valor === 'Consulto con el profesor(a).'))
                return 'Indicaste que nunca pides ayuda; elige una forma de resolver dudas por tu cuenta.';
        },
        aportar: function (a, valor) {
            if ((a.colaboracion || 0) <= 2 && valor === 'Participar en grupos de estudio.')
                return 'Indicaste poca disposición a colaborar en grupo.';
        }
    };
    function conflicto(regla, respuestas, valor) {
        var fn = REGLAS[regla];
        return fn ? (fn(respuestas, valor) || '') : '';
    }

    /* ---------- Cálculo de resultados ----------
       a = respuestas normalizadas:
       { carrera, ciclo, cursos[], otroCurso, objetivos[], tiempo, planificacion, organizacion, obstaculos[],
         metodos[], preparacion, practica, efectividad, mejorar[],
         cursosDiag[], temasDificiles[], quiz: [índices] (del primer curso de cursosDiag),
         estres, motivacion, sueno, confianza, actividades[],
         pedirAyuda, resolverDudas, colaboracion, recibir[], aportar[] } */
    function promedio(arr) {
        var v = arr.filter(function (x) { return typeof x === 'number' && !isNaN(x); });
        return v.length ? Math.round(v.reduce(function (s, x) { return s + x; }, 0) / v.length) : null;
    }
    function escala(n) { return n ? Math.round((n - 1) / 4 * 100) : null; } // 1..5 → 0..100

    var MAPA = {
        tiempo: { 'Menos de 5 horas': 35, '5–10 horas': 60, '11–15 horas': 80, 'Más de 15 horas': 90 },
        planificacion: { 'Sí, siempre': 95, 'A veces': 60, 'Casi nunca': 25, 'Solo antes de exámenes': 35 },
        organizacion: { 'Agenda o planner': 90, 'Calendario digital': 90, 'Notas sueltas': 50, 'No llevo un control fijo': 20 },
        preparacion: { 'Estudio con anticipación y un plan.': 95, 'Estudio unos días antes.': 65, 'Estudio el día anterior.': 35, 'Suelo improvisar.': 15 },
        practica: { 'Siempre (casi todos los días)': 95, 'Frecuentemente (2–3 veces por semana)': 80, 'A veces (1 vez por semana)': 55, 'Rara vez.': 30, 'Nunca.': 10 },
        estres: { 'Muy frecuentemente': 15, 'Frecuentemente': 35, 'A veces': 65, 'Rara vez': 85, 'Nunca': 95 },
        sueno: { 'Duermo 7–9 horas (descanso bien)': 90, 'Duermo 5–6 horas (me alcanza, pero podría mejorar)': 55, 'Duermo menos de 5 horas (suelo estar cansado(a))': 25, 'Tengo un horario irregular de sueño': 40 },
        pedirAyuda: { 'Siempre, no tengo problema.': 95, 'Frecuentemente.': 80, 'A veces.': 60, 'Rara vez.': 35, 'Nunca, prefiero resolverlo solo(a).': 15 }
    };
    function mapa(tabla, valor) { return valor in MAPA[tabla] ? MAPA[tabla][valor] : null; }

    function nivel(p) { return p >= 80 ? 'Avanzado' : p >= 60 ? 'En progreso' : 'Inicial'; }

    function diagnosticar(a) {
        a = a || {};
        var principal = (a.cursosDiag || [])[0] || '';
        var ev = principal ? evaluar(principal, a.quiz) : null;
        var metodosActivos = (a.metodos || []).filter(function (m) {
            return ['Ejercicios o práctica', 'Flashcards', 'Mapas mentales'].indexOf(m) >= 0;
        }).length;

        var dims = {
            organizacion: promedio([mapa('tiempo', a.tiempo), mapa('planificacion', a.planificacion), mapa('organizacion', a.organizacion)]),
            metodos: promedio([mapa('preparacion', a.preparacion), mapa('practica', a.practica), escala(a.efectividad),
                               a.metodos && a.metodos.length ? 45 + metodosActivos * 18 : null]),
            conocimiento: ev ? ev.pct : null,
            bienestar: promedio([mapa('estres', a.estres), mapa('sueno', a.sueno), escala(a.motivacion), escala(a.confianza),
                                 a.actividades && a.actividades.length ? (a.actividades.indexOf('Ninguna') >= 0 ? 20 : 60 + Math.min(a.actividades.length, 3) * 12) : null]),
            colaboracion: promedio([mapa('pedirAyuda', a.pedirAyuda), escala(a.colaboracion)])
        };
        var NOMBRES = { organizacion: 'Organización del tiempo', metodos: 'Métodos de estudio', conocimiento: 'Conocimiento del curso', bienestar: 'Bienestar y descanso', colaboracion: 'Aprendizaje colaborativo' };

        var general = promedio([dims.organizacion, dims.metodos, dims.conocimiento, dims.conocimiento, dims.bienestar, dims.colaboracion]);
        if (general === null) general = 0;

        var fortalezas = [], mejorar = [];
        Object.keys(dims).forEach(function (k) {
            if (dims[k] === null) return;
            if (dims[k] >= 70) fortalezas.push(NOMBRES[k]);
            else if (dims[k] < 55) mejorar.push(NOMBRES[k]);
        });
        if (ev) ev.temasBien.forEach(function (t) { fortalezas.push(t + ' (' + principal + ')'); });

        // Temas por reforzar: los que marcó como difíciles + los que falló en la mini evaluación
        var reforzar = (a.temasDificiles || []).slice();
        if (ev) ev.temasMal.forEach(function (t) { if (reforzar.indexOf(t) < 0) reforzar.push(t); });

        // Prioridad de cursos: el evaluado según su nota; los demás en el orden en que se eligieron
        var prioridades = (a.cursosDiag || []).map(function (c, i) {
            var p;
            if (i === 0 && ev) p = ev.pct < 50 ? 'alta' : ev.pct < 80 ? 'media' : 'baja';
            else p = i === 1 ? 'media' : 'baja';
            return { curso: c, prioridad: p, nota: i === 0 && ev ? ev.pct : null };
        });

        // Descanso real a partir del sueño y el estrés (para la barra de "Descanso y energía")
        var descanso = promedio([mapa('sueno', a.sueno), mapa('estres', a.estres)]);

        // Consejo según el área más débil
        var debil = Object.keys(dims).filter(function (k) { return dims[k] !== null; })
            .sort(function (x, y) { return dims[x] - dims[y]; })[0];
        var CONSEJOS = {
            organizacion: 'Tu punto más débil es la organización: reserva bloques fijos de estudio en tu calendario y registra tus entregas en un solo lugar.',
            metodos: 'Tu punto más débil son los métodos: cambia la relectura por práctica activa (ejercicios, flashcards) y empieza a preparar las evaluaciones con más anticipación.',
            conocimiento: 'Tu punto más débil está en los temas de ' + (principal || 'tu curso') + ': empieza por las bases y practica con ejercicios guiados.',
            bienestar: 'Tu punto más débil es el bienestar: cuidar tu sueño y bajar el estrés hará que estudies mejor. Incluye pausas y descanso en tu plan.',
            colaboracion: 'Tu punto más débil es pedir ayuda: resolver dudas a tiempo con compañeros o profesores te ahorrará horas de estudio.'
        };
        var consejo = debil ? CONSEJOS[debil] : 'Completa todas las etapas para recibir un consejo personalizado.';

        // Ruta de 4 semanas coherente con el tiempo disponible y los resultados
        var horas = { 'Menos de 5 horas': '3–4 h', '5–10 horas': '6–8 h', '11–15 horas': '10–12 h', 'Más de 15 horas': '12–15 h' }[a.tiempo] || 'tus horas disponibles';
        var temasTxt = reforzar.slice(0, 2).join(' y ') || 'los temas base';
        var segundo = (a.cursosDiag || [])[1];
        var semanas = [
            'Reforzar bases de ' + (principal || 'tu curso prioritario') + ': ' + temasTxt + ' (' + horas + ' a la semana).',
            dims.metodos !== null && dims.metodos < 60
                ? 'Practicar con ejercicios guiados y flashcards en lugar de solo releer.'
                : 'Practicar con ejercicios guiados y quizzes de ' + (principal || 'tu curso') + '.',
            (a.preparacion === 'Estudio el día anterior.' || a.preparacion === 'Suelo improvisar.')
                ? 'Simular un examen con exámenes pasados al menos 5 días antes de tu evaluación.'
                : 'Aplicar lo aprendido en problemas mixtos y exámenes pasados.',
            segundo
                ? 'Repetir el diagnóstico de ' + (principal || 'tu curso') + ' para medir tu avance y empezar con ' + segundo + '.'
                : 'Repetir el diagnóstico de ' + (principal || 'tu curso') + ' para medir tu avance.'
        ];

        var objetivo = (a.objetivos || []).filter(function (o) { return o !== 'Otros'; })[0];
        if (!objetivo && a.otroObjetivo) objetivo = a.otroObjetivo;

        return {
            general: general, nivel: nivel(general),
            dims: dims, nombres: NOMBRES, descanso: descanso,
            evaluacion: ev, cursoPrincipal: principal,
            fortalezas: fortalezas, mejorar: mejorar, reforzar: reforzar,
            oportunidades: (a.objetivos || []).length,
            prioridades: prioridades, consejo: consejo, semanas: semanas,
            objetivo: objetivo ? objetivo.charAt(0).toLowerCase() + objetivo.slice(1) : 'mejorar tu comprensión, organización y confianza'
        };
    }

    /* ---------- Lectura de las respuestas de la app móvil (7 etapas) ---------- */
    function leer(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } }
    function respuestasMovil() {
        var e1 = leer('studentmind_diagnostic_stage1'), e2 = leer('studentmind_diagnostic_stage2'),
            e3 = leer('studentmind_diagnostic_stage3'), e4 = leer('studentmind_diagnostic_stage4'),
            e5 = leer('studentmind_diagnostic_stage5'), e6 = leer('studentmind_diagnostic_stage6');
        return {
            carrera: e1.career, ciclo: e1.cycle, cursos: e1.courses || [], otroCurso: e1.otherCourseText,
            objetivos: e1.goals || [], otroObjetivo: e1.otherGoalText,
            tiempo: e2.weeklyTime, planificacion: e2.planningHabit, organizacion: e2.taskOrganization, obstaculos: e2.obstacles || [],
            metodos: e3.studyMethods || [], preparacion: e3.examPreparation, practica: e3.practiceFrequency,
            efectividad: e3.effectivenessScore, mejorar: e3.improvements || [],
            cursosDiag: e4.selectedCourses || [], temasDificiles: e4.difficultTopics || [], quiz: e4.quizAnswers || [],
            estres: e5.stressFrequency, motivacion: e5.motivationScore, sueno: e5.sleepHabit, confianza: e5.confidenceScore,
            actividades: e5.copingActivities || [],
            pedirAyuda: e6.askHelpFrequency, resolverDudas: e6.solveDoubtsMethod, colaboracion: e6.collaborationScore,
            recibir: e6.receiveSupport || [], aportar: e6.contributeCommunity || [],
            completas: [!!e1.stage1Completed, !!e2.stage2Completed, !!e3.stage3Completed, !!e4.stage4Completed, !!e5.stage5Completed, !!e6.stage6Completed]
        };
    }

    global.SMC_TEST = {
        CICLOS: CICLOS, CARRERAS: CARRERAS, CURSOS: CURSOS,
        cursosDeCarrera: cursosDeCarrera, cursosDiagnosticables: cursosDiagnosticables,
        tieneEvaluacion: tieneEvaluacion, datosCurso: datosCurso, evaluar: evaluar,
        conflicto: conflicto, diagnosticar: diagnosticar, respuestasMovil: respuestasMovil
    };
})(window);
